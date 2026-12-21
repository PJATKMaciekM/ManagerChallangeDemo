import { useEffect } from 'react'
import {
  ArrowRight,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  History,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { FlowShell } from '../../components/FlowShell'
import { acknowledgeInstructions } from '../../services/sessionService'

const iconProps = { className: 'h-5 w-5', strokeWidth: 1.5 }

const apps = [
  {
    name: 'Dokumenty',
    icon: <FileText {...iconProps} />,
    features:
      'Edytor tekstu: pogrubienie, kursywa, przekreślenie, nagłówki, listy, cofnij i ponów. Zmiana nazwy, autozapis ze statusem zapisu i licznik słów.',
  },
  {
    name: 'Pliki',
    icon: <FolderOpen {...iconProps} />,
    features:
      'Trzy foldery: Zarządzanie projektem, Zarządzanie zespołem i Raporty. Tworzenie, otwieranie i zmiana nazwy dokumentów oraz arkuszy.',
  },
  {
    name: 'Arkusze',
    icon: <FileSpreadsheet {...iconProps} />,
    features:
      'Edycja komórek, zmiana szerokości i wstawianie kolumn, formuły SUM, AVERAGE, MIN, MAX i COUNT. Zmiana nazwy i autozapis.',
  },
  {
    name: 'Dziennik',
    icon: <History {...iconProps} />,
    features: 'Historia Twoich działań: otwarte aplikacje, zapisy i zmiany nazw.',
  },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-[var(--border)] pt-6">
      <h2 className="text-base font-medium">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-6 text-[var(--text-secondary)]">
        {children}
      </div>
    </section>
  )
}

export function InstructionsApp() {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'AI Manager Challenge — Instrukcja'
  }, [])

  const handleContinue = () => {
    acknowledgeInstructions()
    navigate('/symulacje')
  }

  return (
    <FlowShell showLogout>
      <main className="flex flex-1 justify-center px-6 py-10">
        <article className="animate-enter w-full max-w-2xl space-y-6 rounded-xl bg-[var(--paper)] p-8 text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,0.3),0_16px_40px_rgba(0,0,0,0.35)]">
          <header>
            <p className="font-mono text-xs text-[var(--text-muted)]">Instrukcja</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-[28px] leading-tight font-medium">
              Jak działa AI Manager Challenge
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              To wirtualne stanowisko pracy kierownika projektu. W symulacji
              pracujesz na dokumentach i arkuszach tak jak w prawdziwej firmie:
              czytasz raporty, analizujesz dane i przygotowujesz odpowiedzi.
              Wersja Demo służy do zapoznania się ze środowiskiem i nie jest
              oceniana.
            </p>
          </header>

          <Section title="Jak to działa">
            <p>
              Po rozpoczęciu symulacji zobaczysz pulpit. Aplikacje otwierają się
              z pulpitu w osobnych oknach przeglądarki, więc{' '}
              <strong className="font-medium text-[var(--text)]">
                zezwól na wyskakujące okna
              </strong>{' '}
              dla tej strony i nie zamykaj głównej karty z pulpitem. Jeśli
              aplikacja otworzy się w karcie zamiast w oknie, to też jest w
              porządku.
            </p>
            <p>
              Zmiany zapisują się automatycznie w tej przeglądarce i są widoczne
              we wszystkich otwartych oknach. Przycisk „Resetuj demo” na pasku
              zadań przywraca dokumenty i arkusze do stanu początkowego.
            </p>
          </Section>

          <Section title="Dostępne aplikacje">
            <ul className="space-y-4">
              {apps.map((app) => (
                <li key={app.name} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--raised)] text-[var(--text)]">
                    {app.icon}
                  </div>
                  <div>
                    <p className="font-medium text-[var(--text)]">{app.name}</p>
                    <p>{app.features}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p>
              Poczta, Czat i Asystent AI są widoczne na pulpicie w sekcji
              „Wkrótce”, ale w tej wersji nie są jeszcze aktywne.
            </p>
          </Section>

          <Section title="Czas dostępu">
            <p>
              Rozpoczęcie symulacji uruchamia czas dostępu. Na pulpicie pojawi
              się zegar z pozostałym czasem. Odświeżenie karty nie restartuje
              licznika. Gdy czas minie, zobaczysz komunikat „Symulacja
              zakończona”. Pulpit i aplikacje pozostają wtedy dostępne.
            </p>
          </Section>

          <div className="flex justify-end border-t border-[var(--border)] pt-6">
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.99]"
            >
              Zrozumiałem, przejdź do symulacji
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </article>
      </main>
    </FlowShell>
  )
}
