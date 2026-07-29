import Link from "next/link";
import {
  AlertTriangle, Settings, LayoutList, Check, X, FileText, Image as ImageIcon,
  CalendarDays, CalendarCheck, BedDouble, Star, Mail, ClipboardList, ArrowRight, ListOrdered, Contrast,
} from "lucide-react";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

// Sommaire : titres synchronisés avec les <Step> ci-dessous.
const SUMMARY = [
  "Traiter une demande de réservation",
  "Voir les disponibilités et ajouter une réservation",
  "Bloquer des dates",
  "Modifier un texte du site",
  "Changer une photo",
  "Régler la photo d'accueil et son ombrage",
  "Modifier les tarifs et les chambres",
  "Gérer les avis",
  "Répondre aux messages",
  "Noter une remarque",
];

function Step({
  n, icon, title, children, href, linkLabel,
}: {
  n: number; icon: React.ReactNode; title: string; children: React.ReactNode; href?: string; linkLabel?: string;
}) {
  return (
    <div id={`etape-${n}`} className="scroll-mt-24 rounded-2xl border border-line bg-kaz p-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flamboyant/10 font-display text-flamboyant">{n}</span>
        <span className="inline-flex items-center gap-2 font-display text-lg">
          <span className="text-lagon">{icon}</span> {title}
        </span>
      </div>
      <div className="mt-3 space-y-2 text-[0.95rem] leading-relaxed text-basalte/85">{children}</div>
      {href && (
        <Link href={href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-lagon hover:gap-2.5">
          {linkLabel} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

export default async function ModeEmploiPage() {
  const s = await getSettings();
  const notif = s.notification_email || "(non défini)";

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl md:text-3xl">Mode d'emploi</h1>
        <p className="mt-1 text-vanille">Tout est simple. En cas de doute, revenez sur cette page.</p>
      </header>

      {/* Étape prioritaire */}
      <div className="rounded-2xl border-2 border-flamboyant/50 bg-flamboyant/5 p-5">
        <div className="flex items-center gap-2 font-display text-lg text-flamboyant">
          <AlertTriangle size={22} /> À faire en tout premier
        </div>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-basalte/90">
          Vérifiez l'<strong>adresse e-mail qui reçoit les demandes de réservation et les messages</strong>.
          Pour l'instant, elle est réglée sur :
        </p>
        <p className="my-3 rounded-xl bg-kaz px-4 py-2.5 font-medium text-basalte">{notif}</p>
        <p className="text-[0.95rem] leading-relaxed text-basalte/90">
          Si ce n'est pas <strong>votre</strong> adresse, changez-la tout de suite dans Paramètres, sinon vos futures
          demandes de réservation arriveront chez quelqu'un d'autre sans que vous le sachiez.
        </p>
        <Link href="/admin/parametres" className="btn btn-primary mt-4">
          <Settings size={18} /> Changer mon adresse maintenant
        </Link>
      </div>

      {/* Sommaire */}
      <nav className="rounded-2xl border border-line bg-kaz p-5">
        <div className="flex items-center gap-2 font-display text-lg">
          <ListOrdered size={20} className="text-lagon" /> Sommaire
        </div>
        <ol className="mt-3 space-y-1.5">
          {SUMMARY.map((title, i) => (
            <li key={i}>
              <Link href={`#etape-${i + 1}`} className="inline-flex items-baseline gap-2 text-[0.95rem] text-basalte/85 hover:text-lagon">
                <span className="font-display text-sm text-flamboyant">{i + 1}.</span> {title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-4">
        <Step n={1} icon={<LayoutList size={20} />} title="Traiter une demande de réservation" href="/admin" linkLabel="Aller aux demandes">
          <p>Chaque nouvelle demande apparaît dans <strong>Demandes</strong> (et vous recevez un e-mail).</p>
          <p>Sur chaque demande, deux gros boutons :</p>
          <ul className="ml-1 space-y-1">
            <li className="flex items-center gap-2"><Check size={16} className="text-canne" /> <strong>Accepter</strong> : le client reçoit aussitôt un e-mail de confirmation avec les dates et l'adresse.</li>
            <li className="flex items-start gap-2"><X size={16} className="mt-0.5 shrink-0 text-flamboyant" /> <strong>Refuser</strong> : vous pouvez ajouter un petit mot d'explication (facultatif), puis le client reçoit un e-mail poli l'informant que ce n'est pas possible.</li>
          </ul>
          <p>Un seul geste suffit. La demande passe ensuite dans « Demandes traitées ».</p>
          <p className="rounded-xl bg-sab px-3 py-2">
            <strong>Réservation prise par téléphone, WhatsApp ou en direct ?</strong> En haut de la page
            <strong> Demandes</strong>, le bouton <strong>« Ajouter une réservation »</strong> vous permet de
            l'enregistrer vous-même : choisissez l'hébergement, les dates et le nom. Elle est aussitôt confirmée
            et <strong>bloque les dates</strong> pour éviter tout double-booking (aucun e-mail n'est envoyé au client).
            Vous pouvez aussi l'ajouter depuis le Calendrier (voir l'étape suivante).
          </p>
        </Step>

        <Step n={2} icon={<CalendarCheck size={20} />} title="Voir les disponibilités et ajouter une réservation" href="/admin/calendrier" linkLabel="Ouvrir le calendrier">
          <p>Dans <strong>Calendrier</strong>, vous voyez tout ce qui est libre ou occupé, sur les 3 prochains mois.</p>
          <p><strong>Vérifier une date :</strong> choisissez une arrivée et un départ. Pour chaque hébergement, vous voyez d'un coup d'œil s'il est libre ou complet.</p>
          <p className="rounded-xl bg-sab px-3 py-2">
            Dès qu'un hébergement est libre sur ces dates, un bouton <strong>« Ajouter »</strong> apparaît à côté :
            il ouvre le formulaire <strong>déjà pré-rempli</strong> avec le bon hébergement et les bonnes dates. Il ne
            vous reste qu'à mettre le nom et à enregistrer.
          </p>
          <p><strong>La vue d'ensemble (calendrier du mois) :</strong> chaque jour a une couleur.</p>
          <ul className="ml-1 space-y-1">
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded bg-canne/25" /> Libre</li>
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded bg-frangipani/70" /> Dortoir partiellement occupé</li>
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded bg-flamboyant" /> Complet / occupé</li>
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded bg-basalte" /> Bloqué</li>
          </ul>
          <p>Pour le <strong>dortoir</strong>, comme il y a plusieurs lits, chaque jour affiche le nombre de <strong>lits occupés sur le total</strong> (par exemple <strong>2/6</strong>). Touchez un jour pour voir le détail.</p>
        </Step>

        <Step n={3} icon={<CalendarDays size={20} />} title="Bloquer des dates" href="/admin/calendrier" linkLabel="Ouvrir le calendrier">
          <p>Toujours dans <strong>Calendrier</strong>, la partie « Bloquer des dates » rend des nuits indisponibles (travaux, congés).</p>
          <p>Choisissez l'hébergement (ou toute l'auberge), la première et la dernière nuit, puis validez. Ces nuits n'apparaîtront plus à la réservation. Vous pourrez les débloquer quand vous voulez.</p>
        </Step>

        <Step n={4} icon={<FileText size={20} />} title="Modifier un texte du site" href="/admin/contenu" linkLabel="Modifier les textes">
          <p>Dans <strong>Textes du site</strong>, chaque bloc de texte a son cadre. Modifiez ce que vous voulez, puis
          appuyez sur <strong>Enregistrer</strong>. Le site se met à jour tout seul.</p>
          <p>Vous pouvez aussi y ajouter ou modifier les questions/réponses de la FAQ.</p>
        </Step>

        <Step n={5} icon={<ImageIcon size={20} />} title="Changer une photo" href="/admin/photos" linkLabel="Gérer les photos">
          <p>Dans <strong>Photos</strong>, choisissez l'emplacement (photo principale, chambre…) et appuyez sur
          <strong> Ajouter</strong>.</p>
          <p>Importez n'importe quelle photo depuis votre téléphone : un cadre s'affiche et vous <strong>zoomez / déplacez</strong> l'image pour bien la cadrer. Le bon format est imposé automatiquement, vous ne pouvez pas vous tromper.</p>
          <p>Ajoutez une petite <strong>description</strong> de la photo (utile pour Google), puis validez.</p>
          <p className="rounded-xl bg-sab px-3 py-2">
            <strong>Photo d'accueil sur mobile :</strong> l'emplacement <strong>« Photo d'accueil - version mobile »</strong> permet
            de mettre une photo cadrée verticalement, plus jolie sur les téléphones. Si vous n'en mettez pas, c'est la photo
            d'accueil principale (ordinateur) qui s'affiche partout.
          </p>
          <p className="rounded-xl bg-sab px-3 py-2">
            <strong>Retirer une photo sans la perdre :</strong> le bouton « Retirer du site » ne supprime pas la
            photo, il l'envoie dans la <strong>Bibliothèque</strong> (dans le menu). Vous pourrez l'y
            <strong> réutiliser</strong> plus tard sur n'importe quel emplacement, ou la supprimer définitivement.
          </p>
        </Step>

        <Step n={6} icon={<Contrast size={20} />} title="Régler la photo d'accueil et son ombrage" href="/admin/parametres" linkLabel="Ouvrir les Paramètres">
          <p>Sur la photo d'accueil, un léger <strong>voile foncé</strong> (l'ombrage) est posé pour que le titre blanc reste lisible, même quand la photo est claire.</p>
          <p>Dans <strong>Paramètres → Photo d'accueil</strong>, vous le réglez avec un <strong>aperçu en direct</strong> :</p>
          <ul className="ml-1 space-y-1">
            <li>• un <strong>curseur d'assombrissement</strong> : vers la gauche la photo est plus claire, vers la droite le texte ressort mieux ;</li>
            <li>• une <strong>couleur d'ombrage</strong> (sombre, gris, bleu nuit ou chaud).</li>
          </ul>
          <p>Pratique si vous changez la photo d'accueil : réglez l'ombrage pour que ce soit à la fois joli et lisible, puis <strong>Enregistrez</strong>.</p>
        </Step>

        <Step n={7} icon={<BedDouble size={20} />} title="Modifier les tarifs et les chambres" href="/admin/chambres" linkLabel="Modifier les chambres">
          <p>Dans <strong>Chambres &amp; tarifs</strong>, touchez une chambre pour l'ouvrir. Vous pouvez changer son nom,
          sa description, ses tarifs, le nombre de lits du dortoir, etc. Enregistrez et c'est en ligne.</p>
        </Step>

        <Step n={8} icon={<Star size={20} />} title="Gérer les avis" href="/admin/avis" linkLabel="Gérer les avis">
          <p>Dans <strong>Avis</strong>, ajoutez de nouveaux avis clients, modifiez-les ou masquez-les. Les notes
          globales (Google, Tripadvisor) se changent dans Paramètres.</p>
        </Step>

        <Step n={9} icon={<Mail size={20} />} title="Répondre aux messages" href="/admin/messages" linkLabel="Voir les messages">
          <p>Les messages du formulaire de contact arrivent dans <strong>Messages</strong> (et par e-mail). Appuyez sur
          <strong> Répondre</strong> pour répondre directement depuis votre boîte mail.</p>
        </Step>

        <Step n={10} icon={<ClipboardList size={20} />} title="Noter une remarque" href="/admin/remarques" linkLabel="Ouvrir les remarques">
          <p>Un souci sur le site, une idée, quelque chose à corriger ? Notez-le dans <strong>Remarques</strong>.</p>
          <p>Vos remarques restent enregistrées là, bien au calme, pour qu'on les voie et qu'on les traite ensemble sans rien oublier.</p>
        </Step>
      </div>

      <p className="rounded-xl bg-sab p-4 text-center text-sm text-vanille">
        Vous pouvez changer votre <strong>mot de passe</strong> quand vous voulez dans <strong>Paramètres</strong>.<br />
        Une question qui n'est pas ici ? Notez-la dans Remarques, on la verra ensemble.
      </p>
    </div>
  );
}
