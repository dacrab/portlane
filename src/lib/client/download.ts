import { stringField } from '#lib/records.js'

export async function downloadFile(path: string, name: string) {
	const res = await fetch(`/api/file-url?path=${encodeURIComponent(path)}`)
	if (!res.ok) throw new Error('Download failed')
	const url = stringField(await res.json(), 'url')
	if (!url) throw new Error('Unexpected response from file-url API')
	const a = document.createElement('a')
	a.href = url
	a.download = name
	a.target = '_blank'
	a.rel = 'noopener'
	a.click()
}
