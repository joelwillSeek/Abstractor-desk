import { useCounterStore } from './stores/counter'

export default function App() {
  const count = useCounterStore((state) => state.count)
  const increment = useCounterStore((state) => state.increment)

  return (
    <main>
      <h1>Abstractor</h1>
      <p>React is running in Electron {window.api.electronVersion}</p>
      <button onClick={increment}>Clicked {count} times</button>
    </main>
  )
}
