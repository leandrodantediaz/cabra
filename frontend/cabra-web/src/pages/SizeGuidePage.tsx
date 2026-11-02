import './SizeGuidePage.css'

const SIZES: { number: number; cm: string }[] = [
  { number: 39, cm: '26 cm' },
  { number: 40, cm: '26,5 cm' },
  { number: 41, cm: '27,3 cm' },
  { number: 42, cm: '28 cm' },
  { number: 43, cm: '28,5 cm' },
  { number: 44, cm: '29,3 cm' },
  { number: 45, cm: '30 cm' },
  { number: 46, cm: '30,5 cm' },
]

export function SizeGuidePage() {
  return (
    <section className="size-guide">
      <div className="container size-guide__inner">
        <img src="/logo.jpeg" alt="Cabra" className="size-guide__logo" />
        <h1>Guía de tallas</h1>
        <table className="size-guide__table">
          <thead>
            <tr>
              <th>Número</th>
              <th>Centímetros</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((row) => (
              <tr key={row.number}>
                <td>{row.number}</td>
                <td>{row.cm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
