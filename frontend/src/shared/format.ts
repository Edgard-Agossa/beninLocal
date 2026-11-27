const xof = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const dateTime = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const formatXof = (amount: number) => `${xof.format(amount)} FCFA`

export const formatDate = (iso: string) => date.format(new Date(iso))

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))

export const formatPhone = (phone: string) => phone.replace(/(\d{2})(?=\d)/g, '$1 ')
