import type { Metadata } from "next";
import JoinSection from "@/components/JoinSection";

export const metadata: Metadata = {
    title: "Qui sommes-nous ?",
    description:
        "Six artistes indépendants, un studio partagé à Lille, et l'envie de relier les disciplines, les artistes et les publics.",
};

const VISION = [
    {
        title: "Pourquoi Conex existe",
        text: "Pour favoriser les rencontres, les collaborations et l'accès à des propositions artistiques et culturelles.",
    },
    {
        title: "Pour qui",
        text: "Pour les artistes et créateurs, les publics, les habitants et les structures qui souhaitent développer des projets.",
    },
    {
        title: "Comment",
        text: "Par l'organisation d'événements, la mise en réseau, les ateliers et les projets menés en collaboration.",
    },
] as const;

const VALUES = [
    {
        title: "Connexion",
        text: "Nous créons des occasions de rencontre entre des personnes, des disciplines et des univers qui ne se croisent pas toujours. C'est notre raison d'être.",
    },
    {
        title: "Authenticité",
        text: "Nous construisons nos projets à partir de l'expérience du terrain et de l'écoute des personnes impliquées. Nous sommes nous-mêmes artistes indépendants.",
    },
    {
        title: "Exigence",
        text: "Nous accordons de l'attention à la qualité artistique, à l'organisation et à l'accueil des publics. Sans jamais fermer la porte.",
    },
    {
        title: "Ouverture",
        text: "Nous favorisons la participation de personnes aux parcours, aux pratiques et aux niveaux d'expérience variés. Pas besoin d'être artiste pour nous rejoindre.",
    },
] as const;

/** The about page: story, vision, values, team (text only in v0), then the call to join. */
export default function AboutPage() {
    return (
        <main id="main-content">
            <header className="band page-header">
                <div className="grid">
                    <h1 className="t-title">Du studio<br />à la scène</h1>
                </div>
            </header>

            <section className="band light with-panel story">
                <img className="panel" src="/img/portrait.jpg" alt="Un artiste du réseau Conex"
                    width={554} height={660} loading="lazy" />
                <div className="grid">
                    <h2 className="t-subtitle">Notre histoire</h2>
                    <div className="prose">
                        <p className="t-body">
                            Trois frères qui rappent ensemble depuis plus de dix ans. Trois amis qui viennent faire
                            du son avec eux au studio. Six artistes indépendants, et un constat&nbsp;: la musique, la
                            danse et les arts visuels coexistent sans vraiment se croiser.
                        </p>
                        <p className="t-body">
                            Puis il y a eu un concert au Couvent, à Roubaix, monté avec l&apos;association Jam4Joy en
                            février 2024. En sortant, nous voulions en refaire plein. Mais juste des concerts, ou
                            quelque chose de plus gros&nbsp;? Nous avons choisi plus gros&nbsp;: en juillet 2025, nous
                            organisons le TRIPOSTAL, et en octobre, nous créons l&apos;association Conex.
                        </p>
                        <p className="t-body">
                            De cette première expérience est née une conviction&nbsp;: la création artistique gagne à
                            sortir des espaces habituels et à provoquer des rencontres. Conex s&apos;est construite
                            autour de cette envie de relier les disciplines, les artistes et les publics, puis de
                            transformer ces rencontres en projets concrets.
                        </p>
                    </div>
                </div>
            </section>

            <section className="band with-backdrop vision">
                <img className="backdrop" src="/img/silhouette.jpg" alt="" width={552} height={660} loading="lazy" />
                <div className="grid">
                    <h2 className="t-title">Notre vision</h2>
                    <div className="row cols-3">
                        {VISION.map((item) => (
                            <div key={item.title} className="item">
                                <h3 className="t-subtitle">{item.title}</h3>
                                <p className="t-body">{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="band values">
                <div className="grid">
                    <h2 className="t-title">Ce qui<br />nous tient</h2>
                    <div className="row cols-4">
                        {VALUES.map((value) => (
                            <div key={value.title} className="item">
                                <h3 className="t-subtitle">{value.title}</h3>
                                <p className="t-body">{value.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team, text only in v0: the row of photos comes when names, roles and photos are ready (plan v1, task 11) */}
            <section className="band team">
                <div className="grid">
                    <h2 className="t-title">L&apos;équipe</h2>
                    <p className="t-intro">
                        Six fondateurs, tous artistes, qui font vivre l&apos;association à côté de leurs projets.
                    </p>
                </div>
            </section>

            <JoinSection />
        </main>
    );
}
