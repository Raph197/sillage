import { useEffect, useState } from 'react'
import { Barres, Chiffres } from '../../design/composants.jsx'
import PreuveDirecte from './PreuveDirecte.jsx'

const NOMS = {
  '/': 'Accueil', '/session': 'Session', '/debrief': 'Débrief', '/affiche': 'Affiche', '/surfrider': 'Surfrider',
  '/sonde': 'Sonde', '/traversee': 'Traversée', '/mentions': 'Mentions légales', '/confidentialite': 'Confidentialité',
  '/stats': 'Statistiques', '/coulisses': 'Coulisses', '/autre': 'Autres adresses',
}

// Lecture libre des compteurs : la « visite témoin » du jury se vérifie ici.
export default function Stats() {
  const [etat, setEtat] = useState({ statut: 'chargement' })

  useEffect(() => {
    let annule = false
    fetch('/api/stats')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => !annule && setEtat({ statut: 'ok', ...d }))
      .catch((e) => !annule && setEtat({ statut: e.message === '503' ? 'non-configure' : 'indisponible' }))
    return () => { annule = true }
  }, [])

  return (
    <div className="texte-long">
      <h1>Statistiques de visite</h1>
      <p>
        Sillage compte les pages vues, sans cookie ni identifiant : seulement la page et le jour. Pour vérifier
        qu'une visite est comptée, ouvrez une page du site puis rechargez celle-ci : son compteur augmente de un.
      </p>
      <div role="status" aria-live="polite">
        {etat.statut === 'chargement' && <p>Chargement des statistiques…</p>}
        {etat.statut === 'non-configure' && (
          <p>Le compteur n'est pas encore configuré sur ce serveur : aucune visite n'est comptée pour l'instant.</p>
        )}
        {etat.statut === 'indisponible' && (
          <p>Les statistiques sont momentanément indisponibles (réseau coupé ou service de comptage injoignable). Réessayez plus tard.</p>
        )}
      </div>
      <PreuveDirecte />
      {etat.statut === 'ok' && (
        <>
          <Chiffres items={[
            { libelle: 'pages vues au total', nombre: etat.total, ton: 'donnee' },
            { libelle: "aujourd'hui (UTC)", nombre: etat.aujourdhui },
          ]} />
          <Barres
            titre="Pages vues par page"
            colonne="Page"
            unite="Vues"
            lignes={Object.entries(etat.parChemin).map(([c, n]) => ({ cle: c, libelle: NOMS[c] ?? c, valeur: n }))}
          />
        </>
      )}
    </div>
  )
}
