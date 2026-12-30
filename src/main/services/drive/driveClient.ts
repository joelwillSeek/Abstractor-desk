// The few Drive v3 requests sync needs, all inside My Drive/Abstractor/.
const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3'
const FOLDER_TYPE = 'application/vnd.google-apps.folder'

export const FOLDER_NAME = 'Abstractor'
export const FILE_NAME = 'abstractor.json'

export const createDriveClient = (accessToken: () => Promise<string>) => {
  const request = async (url: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers)
    headers.set('authorization', `Bearer ${await accessToken()}`)
    const response = await fetch(url, { ...init, headers, signal: AbortSignal.timeout(30_000) })
    if (!response.ok) throw new Error(`Google Drive request failed (${response.status})`)
    return response
  }

  /** The oldest match, so every device picks the same one. */
  const findId = async (query: string): Promise<string | null> => {
    const params = new URLSearchParams({
      q: `${query} and trashed = false`,
      orderBy: 'createdTime',
      fields: 'files(id)'
    })
    const body = (await (await request(`${API}/files?${params}`)).json()) as {
      files: { id: string }[]
    }
    return body.files[0]?.id ?? null
  }

  const create = async (metadata: object): Promise<string> => {
    const response = await request(`${API}/files?fields=id`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(metadata)
    })
    return ((await response.json()) as { id: string }).id
  }

  return {
    async account() {
      const response = await request(`${API}/about?fields=user(displayName,emailAddress)`)
      const { user } = (await response.json()) as {
        user: { displayName: string; emailAddress: string }
      }
      return { name: user.displayName, email: user.emailAddress }
    },

    async openFile(): Promise<{ id: string; content: unknown }> {
      const folderId =
        (await findId(`name = '${FOLDER_NAME}' and mimeType = '${FOLDER_TYPE}'`)) ??
        (await create({ name: FOLDER_NAME, mimeType: FOLDER_TYPE }))
      const id = await findId(`name = '${FILE_NAME}' and '${folderId}' in parents`)
      if (!id) {
        return { id: await create({ name: FILE_NAME, parents: [folderId] }), content: null }
      }
      const body = await (await request(`${API}/files/${id}?alt=media`)).text()
      return { id, content: body ? JSON.parse(body) : null }
    },

    async write(id: string, content: unknown) {
      await request(`${UPLOAD}/files/${id}?uploadType=media`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(content, null, 2)
      })
    }
  }
}
