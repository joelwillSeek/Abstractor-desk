import type { AxiosRequestConfig } from 'axios'
import type { ApiClient } from '../network/apiClient'
// The few Drive v3 requests sync needs, all inside My Drive/Abstractor/.
const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3'
const FOLDER_TYPE = 'application/vnd.google-apps.folder'

export const FOLDER_NAME = 'Abstractor'
export const FILE_NAME = 'abstractor.json'

export const createDriveClient = (http: ApiClient, accessToken: () => Promise<string>) => {
  const request = async <T>(config: AxiosRequestConfig) => {
    const headers = { ...config.headers, authorization: `Bearer ${await accessToken()}` }
    return (await http.request<T>({ ...config, headers })).data
  }

  /** The oldest match, so every device picks the same one. */
  const findId = async (query: string): Promise<string | null> => {
    const params = new URLSearchParams({
      q: `${query} and trashed = false`,
      orderBy: 'createdTime',
      fields: 'files(id)'
    })
    const body = await request<{ files: { id: string }[] }>({ url: `${API}/files?${params}` })
    return body.files[0]?.id ?? null
  }

  const create = async (metadata: object): Promise<string> => {
    const body = await request<{ id: string }>({
      method: 'post',
      url: `${API}/files?fields=id`,
      data: metadata
    })
    return body.id
  }

  return {
    async account() {
      const { user } = await request<{ user: { displayName: string; emailAddress: string } }>({
        url: `${API}/about?fields=user(displayName,emailAddress)`
      })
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
      // Kept as text, so an unreadable file is reported instead of silently replaced.
      const body = await request<string>({
        url: `${API}/files/${id}?alt=media`,
        responseType: 'text',
        transformResponse: (data) => data
      })
      return { id, content: body ? JSON.parse(body) : null }
    },

    /** Deletes the older versions Drive keeps of a file, so removed data is really gone. */
    async deleteHistory(id: string) {
      const { revisions } = await request<{ revisions: { id: string }[] }>({
        url: `${API}/files/${id}/revisions?fields=revisions(id)&pageSize=1000`
      })
      // Oldest first; the last one is the current content.
      for (const revision of revisions.slice(0, -1)) {
        await request({ method: 'delete', url: `${API}/files/${id}/revisions/${revision.id}` })
      }
    },

    async write(id: string, content: unknown) {
      await request({
        method: 'patch',
        url: `${UPLOAD}/files/${id}?uploadType=media`,
        headers: { 'content-type': 'application/json' },
        data: JSON.stringify(content, null, 2)
      })
    }
  }
}
