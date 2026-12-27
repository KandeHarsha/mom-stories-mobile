// Sends multipart form data that includes local files.
//
// Expo replaces the global fetch with its own implementation, which cannot send React
// Native file parts ({ uri, type, name }) and fails with "Unsupported FormDataPart
// implementation". React Native's XMLHttpRequest still streams those parts from disk.
export interface UploadResponse {
  ok: boolean
  status: number
  text: () => Promise<string>
  json: () => Promise<any>
}

export function uploadFormData(
  url: string,
  formData: FormData,
  options: { method?: 'POST' | 'PUT' | 'PATCH'; headers?: Record<string, string> } = {}
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(options.method ?? 'POST', url)

    // Leave out Content-Type so the multipart boundary is set automatically.
    for (const [key, value] of Object.entries(options.headers ?? {})) {
      if (key.toLowerCase() !== 'content-type') {
        xhr.setRequestHeader(key, value)
      }
    }

    xhr.onload = () => {
      const body = xhr.responseText ?? ''
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: async () => body,
        json: async () => JSON.parse(body),
      })
    }
    xhr.onerror = () => reject(new Error('Network request failed'))
    xhr.ontimeout = () => reject(new Error('Upload timed out'))

    xhr.send(formData)
  })
}
