// Quiz bilingue : chaque question existe en français et en anglais, avec la même bonne position.
export const QUESTIONS = [
  {
    fr: { q: 'En anglais, « une vague » se dit…', options: ['a wave', 'a wall', 'a wage'] },
    en: { q: 'In French, « a wave » is…', options: ['une vague', 'un mur', 'un salaire'] },
    bonne: 0,
  },
  {
    fr: { q: 'En anglais, « la marée » se dit…', options: ['the tire', 'the tide', 'the tie'] },
    en: { q: 'In French, « the tide » is…', options: ['la cravate', 'la marée', 'le pneu'] },
    bonne: 1,
  },
  {
    fr: { q: 'En anglais, « la plage » se dit…', options: ['the peach', 'the beech', 'the beach'] },
    en: { q: 'In French, « the beach » is…', options: ['la pêche', 'le hêtre', 'la plage'] },
    bonne: 2,
  },
  {
    fr: { q: 'En anglais, « une mouette » se dit…', options: ['a seagull', 'a seahorse', 'a seal'] },
    en: { q: 'In French, « a seagull » is…', options: ['une mouette', 'un hippocampe', 'un phoque'] },
    bonne: 0,
  },
  {
    fr: { q: 'En anglais, « une planche de surf » se dit…', options: ['a surf table', 'a surfboard', 'a surf plank'] },
    en: { q: 'In French, « a surfboard » is…', options: ['une table de surf', 'une planche de surf', 'un bateau de surf'] },
    bonne: 1,
  },
  {
    fr: {
      q: 'Vous trouvez une bouteille en plastique sur la plage. Que faites-vous ?',
      options: ['Je la laisse, la marée la reprendra', 'Je la mets au tri ou à la poubelle', "Je l'enterre dans le sable"],
    },
    en: {
      q: 'You find a plastic bottle on the beach. What do you do?',
      options: ['I leave it, the tide will take it', 'I put it in the recycling or the bin', 'I bury it in the sand'],
    },
    bonne: 1,
  },
]

export const noter = (reponses) => reponses.filter((r, i) => r === QUESTIONS[i].bonne).length
