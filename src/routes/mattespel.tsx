import { createFileRoute } from "@tanstack/react-router";
import { GamePicker } from "@/components/GamePicker";

export const Route = createFileRoute("/mattespel")({
  head: () => ({
    meta: [
      { title: "Mattespel – Räknebladet" },
      {
        name: "description",
        content:
          "Välj och skriv ut matematikspel på A4: Sänka skepp, mattebingo och ordgömma.",
      },
      { property: "og:title", content: "Mattespel – Räknebladet" },
      { property: "og:description", content: "Utskrivbara matematikspel för klassrummet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GamesHome,
});
function GamesHome() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <h1 className="font-display text-2xl font-semibold">Mattespel</h1>
          <p className="text-sm text-muted-foreground">Utskrivbara matematikspel · A4</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <GamePicker />
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">Sänka skepp:</strong> spelplaner med koordinater och
            möjlighet att slumpa skeppen.
          </p>
          <p>
            <strong className="text-foreground">Mattebingo:</strong> elevbrickor med svar och
            lärarens utropslista med uppgifter.
          </p>
          <p>
            <strong className="text-foreground">Ordgömma:</strong> ordletarspel med eget område,
            ordlista och valbar spelplansstorlek.
          </p>
          <p>
            <strong className="text-foreground">Närmast X:</strong> tärningsspel där eleverna
            räknar sig så nära ett valt tal som möjligt – med regler och protokoll.
          </p>
          <p>
            <strong className="text-foreground">Produktjakten - 4-i-rad:</strong> fyra-i-rad med
            produkter ur valda tabeller – slumpad eller tom spelplan med regler.
          </p>
          <p>
            <strong className="text-foreground">Stäng lådan:</strong> tärningsspel med kläpparna
            1–12 där två spelare tränar talkombinationer – med regler och exempel.
          </p>
          <p>
            <strong className="text-foreground">Gör en hel:</strong> bråkbana där spelarna hittar
            bråk som tillsammans bildar en hel – med spelplan, regler och särskild tärning.
          </p>
          <p>
            <strong className="text-foreground">Para ihop:</strong> klippkort med bråk, decimaler,
            procent och bilder som visar samma värde – spela med par, trior eller fyra kort.
          </p>
          <p>
            <strong className="text-foreground">Vem täcker mest?:</strong> rita rektanglar med
            två tärningar och täck flest rutor efter åtta kast – med eget rutnät och protokoll.
          </p>
          <p>
            <strong className="text-foreground">Funktionsmaskinen:</strong> tal går in och nya
            tal kommer ut – räkna ut talen eller hitta regeln, för årskurs 1–3, 4–6 och 7–9.
          </p>
          <p>
            <strong className="text-foreground">Vilket tal tänker jag på?:</strong> ja- och
            nej-frågor om ett hemligt tal 1–100 – med hundraruta att stryka i och protokoll.
          </p>
          <p>
            <strong className="text-foreground">Sannolikhet:</strong> frågor om tärningar, kort,
            kulor och lyckohjul i tre nivåer – på tavlan eller som blad med facit.
          </p>
          <p>
            <strong className="text-foreground">Först till 21:</strong> turas om att lägga till
            1, 2 eller 3 och nå exakt 21 först – på smartboard eller som spelblad för två.
          </p>
          <p>
            <strong className="text-foreground">Multiplikationsspel:</strong> faktor- och
            multipelkedjan i hundrarutan – den som inte kan göra ett drag förlorar.
          </p>
          <p>
            <strong className="text-foreground">Algebrakapplöpning:</strong> två tärningar,
            uttryck och tre hästar per spelare – på tavlan eller som utskrivbar spelplan.
          </p>
          <p>
            <strong className="text-foreground">PLING-PLONG matematik:</strong> matematikfrågor
            bakom rutor som grupperna vänder och samlar poäng på.
          </p>
          <p>
            <strong className="text-foreground">PLING-PLONG ämnen:</strong> välj skolämne för
            färdiga frågor eller skriv in egna frågor och svar.
          </p>
        </div>
      </main>
    </div>
  );
}
