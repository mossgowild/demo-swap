import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { QueryClient } from '@tanstack/react-query'
import { WagmiProvider, deserialize, serialize } from 'wagmi'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { config } from '@/config/wagmi'

export function getContext() {
  const queryClient = new QueryClient()
  return {
    queryClient,
  }
}

export function Provider({
  children,
  queryClient,
}: {
  children: React.ReactNode
  queryClient: QueryClient
}) {
  const persister = createAsyncStoragePersister({
    storage: globalThis.localStorage,
    serialize,
    deserialize,
  })

  return (
    <WagmiProvider config={config}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ persister }}
      >
        {children}
      </PersistQueryClientProvider>
    </WagmiProvider>
  )
}
