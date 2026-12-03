// Quiz bilingue « Pause en famille » : chaque question existe en français et en anglais, avec la même
// bonne position ; `info` (« Le savais-tu ? ») s'affiche après la réponse, juste ou non.
// Trois familles : la traversée, le défi de mots FR ↔ EN, et la mer qu'on protège (le sujet de Sillage).
export const QUESTIONS = [
  {
    fr: { q: 'Combien de temps dure la traversée en Shuttle ?', options: ['Environ 10 minutes', 'Environ 35 minutes', 'Environ 2 heures'], info: 'Environ 35 minutes entre la France et l’Angleterre, voiture comprise !' },
    en: { q: 'How long does the Shuttle crossing take?', options: ['About 10 minutes', 'About 35 minutes', 'About 2 hours'], info: 'About 35 minutes between France and England, car included!' },
    bonne: 1,
  },
  {
    fr: { q: 'En anglais, « une vague » se dit…', options: ['a wave', 'a wall', 'a wage'], info: '« Wave » veut aussi dire « faire coucou de la main » : to wave goodbye.' },
    en: { q: 'In French, « a wave » is…', options: ['une vague', 'un mur', 'un salaire'], info: '« Vague » also means « blurry » in French, just like in English.' },
    bonne: 0,
  },
  {
    fr: { q: 'Quelle longueur fait le tunnel sous la Manche ?', options: ['Environ 5 km', 'Environ 50 km', 'Environ 500 km'], info: 'Environ 50 km, dont près de 38 km sous la mer : la plus longue partie sous-marine d’un tunnel au monde.' },
    en: { q: 'How long is the Channel Tunnel?', options: ['About 5 km', 'About 50 km', 'About 500 km'], info: 'About 50 km, nearly 38 km of it under the sea: the longest undersea section of any tunnel in the world.' },
    bonne: 1,
  },
  {
    fr: { q: 'En anglais, « la marée » se dit…', options: ['the tire', 'the tide', 'the tie'], info: 'Deux fois par jour, la marée monte et descend : les surfeurs la surveillent de près.' },
    en: { q: 'In French, « the tide » is…', options: ['la cravate', 'la marée', 'le pneu'], info: 'Twice a day the tide rises and falls: surfers keep a close eye on it.' },
    bonne: 1,
  },
  {
    fr: { q: 'En sortant du Shuttle en Angleterre, de quel côté roule-t-on ?', options: ['À gauche', 'À droite', 'Au milieu'], info: 'Au Royaume-Uni, on roule à gauche : le volant est donc à droite.' },
    en: { q: 'Driving off the Shuttle in England, which side of the road do you drive on?', options: ['The left', 'The right', 'The middle'], info: 'In the UK you drive on the left, so the steering wheel is on the right. In France: the opposite!' },
    bonne: 0,
  },
  {
    fr: { q: 'En anglais, « une mouette » se dit…', options: ['a seagull', 'a seahorse', 'a seal'], info: 'Et « a seal », c’est un phoque : on en voit parfois en baie de Somme !' },
    en: { q: 'In French, « a seagull » is…', options: ['une mouette', 'un hippocampe', 'un phoque'], info: 'And « un phoque » is a seal: you can sometimes spot them in the Bay of the Somme!' },
    bonne: 0,
  },
  {
    fr: { q: 'En quelle année le tunnel sous la Manche a-t-il ouvert ?', options: ['1964', '1994', '2014'], info: 'Il a été inauguré en mai 1994. Avant, on traversait en bateau… ou à la nage !' },
    en: { q: 'In which year did the Channel Tunnel open?', options: ['1964', '1994', '2014'], info: 'It opened in May 1994. Before that, you crossed by boat… or by swimming!' },
    bonne: 1,
  },
  {
    fr: { q: 'En anglais, « une planche de surf » se dit…', options: ['a surf table', 'a surfboard', 'a surf plank'], info: '« Board » veut dire « planche » : skateboard, snowboard, surfboard…' },
    en: { q: 'In French, « a surfboard » is…', options: ['une table de surf', 'une planche de surf', 'un bateau de surf'], info: '« Planche » means « board »: planche à voile is a windsurf board.' },
    bonne: 1,
  },
  {
    fr: { q: 'L’eau de mer devient trouble et sent bizarre. Que faites-vous ?', options: ['Je plonge quand même', 'Je sors et je le signale', 'Je n’en parle à personne'], info: 'Signaler aide les associations comme Surfrider à repérer les pollutions. C’est le but de Sillage.' },
    en: { q: 'The seawater turns cloudy and smells odd. What do you do?', options: ['I dive in anyway', 'I get out and report it', 'I tell nobody'], info: 'Reporting helps groups like Surfrider spot pollution. That is what Sillage is for.' },
    bonne: 1,
  },
  {
    fr: { q: 'Vous trouvez une bouteille en plastique sur la plage. Que faites-vous ?', options: ['Je la laisse, la marée la reprendra', 'Je la mets au tri ou à la poubelle', 'Je l’enterre dans le sable'], info: 'Une bouteille en plastique peut mettre des centaines d’années à disparaître en mer.' },
    en: { q: 'You find a plastic bottle on the beach. What do you do?', options: ['I leave it, the tide will take it', 'I put it in the recycling or the bin', 'I bury it in the sand'], info: 'A plastic bottle can take hundreds of years to break down at sea.' },
    bonne: 1,
  },
]

export const EQUIPES = ['mouettes', 'phoques']

// Les équipes jouent à tour de rôle : question 0 → équipe 0, question 1 → équipe 1, etc.
export const equipeDe = (n, nbEquipes) => n % nbEquipes

// Score par équipe (une seule case si l'on joue seul).
export function noter(reponses, nbEquipes = 1) {
  const scores = Array(nbEquipes).fill(0)
  reponses.forEach((r, i) => { if (r === QUESTIONS[i].bonne) scores[equipeDe(i, nbEquipes)] += 1 })
  return scores
}
