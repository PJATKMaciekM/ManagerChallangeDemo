import type { SimulationDefinition, SimulationId } from '../types'

export const simulations: SimulationDefinition[] = [
  {
    id: 'demo',
    title: 'Demo',
    subtitle: 'Przegląd statusu projektu',
    description:
      'Zapoznaj się ze środowiskiem: przejrzyj raport statusu sprintu, budżet w arkuszu i notatki zespołu, a potem przygotuj krótką aktualizację dla interesariuszy. Wersja demonstracyjna nie jest oceniana.',
    skills: ['Orientacja w projekcie', 'Komunikacja z interesariuszami'],
    estimatedMinutes: 30,
    timeLimitMinutes: 30,
    available: true,
  },
  {
    id: 'delayed-supplier',
    title: 'Opóźniony dostawca',
    subtitle: 'Zarządzanie ryzykiem',
    description:
      'Kluczowy dostawca przesuwa dostawę o trzy tygodnie. Przeplanuj zakres i poinformuj interesariuszy.',
    skills: ['Zarządzanie ryzykiem', 'Priorytetyzacja'],
    estimatedMinutes: 45,
    timeLimitMinutes: 45,
    available: false,
  },
  {
    id: 'difficult-conversation',
    title: 'Trudna rozmowa z pracownikiem',
    subtitle: 'Przywództwo',
    description:
      'Wyniki doświadczonego członka zespołu spadają. Przygotuj rozmowę i plan wsparcia.',
    skills: ['Feedback', 'Przywództwo'],
    estimatedMinutes: 40,
    timeLimitMinutes: 40,
    available: false,
  },
  {
    id: 'budget-cut',
    title: 'Cięcie budżetu o 20%',
    subtitle: 'Finanse projektu',
    description:
      'Zarząd obcina budżet projektu. Zdecyduj, co ograniczyć, i uzasadnij to w arkuszu.',
    skills: ['Analiza finansowa', 'Decyzyjność'],
    estimatedMinutes: 50,
    timeLimitMinutes: 50,
    available: false,
  },
  {
    id: 'team-conflict',
    title: 'Konflikt w zespole',
    subtitle: 'Współpraca',
    description:
      'Dwóch liderów technicznych spiera się o architekturę. Wypracuj decyzję i plan współpracy.',
    skills: ['Rozwiązywanie konfliktów', 'Komunikacja'],
    estimatedMinutes: 40,
    timeLimitMinutes: 40,
    available: false,
  },
  {
    id: 'overloaded-team',
    title: 'Przeciążony zespół',
    subtitle: 'Planowanie zasobów',
    description:
      'Napływ pilnych zadań w okresie urlopowym. Rozdziel pracę i ustal, czego zespół nie zrobi.',
    skills: ['Delegowanie', 'Planowanie zasobów'],
    estimatedMinutes: 45,
    timeLimitMinutes: 45,
    available: false,
  },
]

export function getSimulation(id: SimulationId): SimulationDefinition | undefined {
  return simulations.find((s) => s.id === id)
}
