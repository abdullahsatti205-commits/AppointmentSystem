import { useState } from 'react'
import { Save, UserRound, ShieldCheck } from 'lucide-react'

export default function SettingsPage({ user, onSave }) {
  const [name, setName] = useState(user.name || '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    try {
      await onSave(name.trim())
      setMessage('Profile name updated.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save your profile. Check your connection and try again.')
    }
  }
  return <section className="mx-auto max-w-3xl"><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#548164]">Account</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Settings</h2><p className="mt-2 text-sm text-[#718077]">Manage your CareFlow profile and account information.</p></div><form onSubmit={submit} className="rounded-2xl border border-[#e0e8e2] bg-white p-6 shadow-sm sm:p-8"><div className="flex items-center gap-3 border-b border-[#edf1ee] pb-5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-[#eaf4ec] text-[#28744b]"><UserRound/></span><div><b className="block">Personal information</b><span className="text-xs capitalize text-[#7a897f]">{user.role} account</span></div></div><label className="mt-6 block text-sm font-semibold">Full name<input value={name} onChange={e=>setName(e.target.value)} required className="mt-2 h-11 w-full rounded-xl border border-[#dce5de] px-3 outline-none focus:border-[#5d9b70]"/></label><label className="mt-4 block text-sm font-semibold">Email address<input value={user.email || ''} disabled className="mt-2 h-11 w-full rounded-xl border border-[#e5ebe6] bg-[#f7f9f7] px-3 text-[#7c8980]"/></label><div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f4f8f5] p-3 text-xs text-[#607568]"><ShieldCheck size={16}/> Your account role is managed by the clinic and cannot be changed here.</div>{message&&<p role="status" className="mt-4 text-sm text-emerald-700">{message}</p>}{error&&<p role="alert" className="mt-4 text-sm text-rose-800">{error}</p>}<button className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#246b4a] px-5 py-3 text-sm font-bold text-white hover:bg-[#195739]"><Save size={16}/> Save changes</button></form></section>
}
