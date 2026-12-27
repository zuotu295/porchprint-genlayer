import { createAccount, createClient, generatePrivateKey, isSuccessful } from 'genlayer-js'
import { studionet } from 'genlayer-js/chains'

const el = id => document.getElementById(id)
const address = '0x0eF54b5D188C771d9f8d4DA618aE9C564F718ca2'
el('address').value = address
el('address').readOnly = true
const slot = 'test:' + address
const secret = sessionStorage.getItem(slot) || generatePrivateKey()
sessionStorage.setItem(slot, secret)
const temporary = createAccount(secret)
let me = temporary.address.toLowerCase()
let client = createClient({ chain: studionet, account: temporary })
let provider, external = false, stale = false
const chainId = '0x' + studionet.id.toString(16)
window.addEventListener('eip6963:announceProvider', ({detail}) => {
  if (detail.info.rdns === 'io.metamask') provider = detail.provider
})
window.dispatchEvent(new Event('eip6963:requestProvider'))

function displayWallet() {
  el('wallet').textContent = (external ? 'MetaMask' : 'Temporary') + ' 路 ' + me
  el('connect').textContent = external ? 'Use temporary wallet' : 'Connect Wallet'
  el('load').textContent = pending() ? 'Resume' : 'Load my record'
}
async function accountOnChain(p) {
  const [owner] = await p.request({method:'eth_accounts'})
  if (!owner || Number(await p.request({method:'eth_chainId'})) !== studionet.id)
    throw Error('Connect MetaMask to GenLayer Studionet.')
  return owner.toLowerCase()
}
async function switchWallet() {
  if (external) return location.reload()
  const p = provider || window.ethereum?.providers?.find(x => x.isMetaMask)
    || (window.ethereum?.isMetaMask && window.ethereum)
  if (!p) throw Error('Install MetaMask or open this site in its browser.')
  await p.request({method:'eth_requestAccounts'})
  const switchChain = () => p.request({method:'wallet_switchEthereumChain',params:[{chainId}]})
  if (Number(await p.request({method:'eth_chainId'})) !== studionet.id) {
    try { await switchChain() }
    catch (err) {
      if (Number(err.code) !== 4902) throw err
      await p.request({method:'wallet_addEthereumChain', params:[{
        chainId, chainName:'GenLayer Studionet', nativeCurrency:studionet.nativeCurrency,
        rpcUrls:studionet.rpcUrls.default.http
      }]})
      if (Number(await p.request({method:'eth_chainId'})) !== studionet.id) await switchChain()
    }
  }
  // Grant account access for this chain, including newly added networks.
  await p.request({method:'wallet_requestPermissions',params:[{eth_accounts:{}}]})
  const selected = await accountOnChain(p)
  const guarded = {async request(args) {
    if (args.method === 'eth_sendTransaction' &&
        (stale || await accountOnChain(p) !== selected || args.params[0].from.toLowerCase() !== selected))
      throw Error('Account changed. Reconnect before signing.')
    return p.request(args)
  }}
  const next = createClient({chain:studionet, account:selected, provider:guarded})
  const data = await next.readContract({address,functionName:'inspect_record',args:[selected],stateStatus:'accepted'})
  if (await accountOnChain(p) !== selected) throw Error('Account changed. Retry connection.')
  client = next
  me = selected
  external = true
  displayWallet()
  render(JSON.parse(data), me)
  status('Connected 路 GenLayer Studionet')
  for (const event of ['accountsChanged','chainChanged','disconnect']) p.on(event, () => {
    stale = true
    el('connect').textContent = 'Reset wallet'
    status('Wallet changed. Reset and reconnect before writing.')
  })
}
let busy = false
const status = message => el('status').textContent = message
function bind(id, action) {
  el(id).onclick = async () => {
    if (busy) return
    busy = true
    document.querySelector('main').inert = true
    try { await action() }
    catch (error) { status(error.message.slice(0, 350) + (pending() ? ' · Use Resume to check the existing transaction.' : '')) }
    finally { busy = false; document.querySelector('main').inert = false }
  }
}
function line(text) {
  const node = document.createElement('article')
  node.textContent = text
  el('log').append(node)
}
function field(id) {
  const text = el(id).value.trim()
  if (text.length < 6) throw Error('Please enter at least six characters.')
  return text
}
async function load(key) {
  if (!/^0x[0-9a-f]{40}$/i.test(key)) throw Error('Enter a valid page address.')
  status('Reading accepted state…')
  const result = await client.readContract({ address, functionName:'inspect_record', args:[key.toLowerCase()], stateStatus:'accepted' })
  render(JSON.parse(result), key)
  status('State loaded · ' + key)
}
const pendingKey = () => external ? slot + ':' + me + ':pending' : slot + ':pending'
const pending = () => JSON.parse(sessionStorage.getItem(pendingKey()))
async function settle() {
  const {hash, key} = pending()
  status('Waiting for validators · ' + hash)
  const receipt = await client.waitForTransactionReceipt({hash, waitUntil:'decided', interval:3000, retries:100})
  if (!isSuccessful(receipt)) {
    sessionStorage.removeItem(pendingKey())
    throw Error('No successful decision. Reload before retrying · ' + hash)
  }
  await load(key)
  sessionStorage.removeItem(pendingKey())
  el('load').textContent = 'Load my record'
  status('Accepted · ' + hash + ' · May still be appealed')
}
async function write(functionName, args, key = me) {
  if (pending()) return settle()
  if (stale) throw Error('Reset and reconnect your wallet.')
  if (!confirm('Publish on Studionet with ' + me + '? Never enter personal data.')) return
  status('Estimating Studionet fees…')
  const fees = await client.estimateTransactionFees({leaderTimeunitsAllocation:180n, validatorTimeunitsAllocation:180n})
  status('Broadcasting…')
  const hash = await client.writeContract({address, functionName, args, fees})
  sessionStorage.setItem(pendingKey(), JSON.stringify({hash, key}))
  el('load').textContent = 'Resume'
  await settle()
}
bind('load', () => pending() ? settle() : load(me))
if (pending()) el('load').textContent = 'Resume'
let current
function render(data,key) {
  current = key.toLowerCase()
  el('page').value = current
  el('log').replaceChildren()
  el('reply').hidden = !data.scene || current === me || me in (data.notes || {})
  if (!data.scene) return line('No memory pinned here yet.')
  line(data.status.toUpperCase() + ' · ' + data.scene + ' — ' + data.claim)
  line(data.support + ' supporting · ' + data.conflict + ' conflicting · ' + data.sources.length + ' counted sources')
  for (const [who,[note,label,source,event,origin,novelty]] of Object.entries(data.notes)) {
    line([label, source, event, origin, novelty].join(' · ') + '\n' + note + '\n' + who)
  }
  line('Addresses are not verified people. This page documents agreement, not historical truth.')
}
bind('read', () => load(el('page').value.trim()))
bind('send', () => write('pin',[field('scene'),field('text')]))
bind('add', () => {
  if (el('page').value.trim().toLowerCase() !== current) throw Error('Open that page first.')
  return write('annotate',[current,field('source'),field('note')],current)
})

bind('connect', switchWallet)
displayWallet()
