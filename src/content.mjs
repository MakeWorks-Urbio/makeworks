// Veškerý obsah webu. Nový projekt = nový záznam v `projects`, nic jiného se měnit nemusí.
export const site = {
  origin: 'https://makeworks-urbio.github.io/makeworks', // po napojení domény změnit na https://makeworks.cz
  email: 'info@webfotografika.cz',
  phone: '+420 704 176 526',
  ico: '88650324',
};

const WFG = 'https://webfotografika.cz', PC = 'https://opravimpocitac.cz';

// Pořadí odpovídá písmenům M A K E W O R K S.
export const letters = [
  { id: 'video', ch: 'M', ink: 'dark' },
  { id: 'automat', ch: 'A', ink: 'dark' },
  { id: 'app', ch: 'K', ink: 'dark', link: '#projekty' },
  { id: 'it', ch: 'E', ink: 'light', link: PC },
  { id: 'web', ch: 'W', ink: 'light', link: WFG },
  { id: 'foto', ch: 'O', ink: 'light' },
  { id: 'tisk', ch: 'R', ink: 'dark' },
  { id: 'post', ch: 'K', ink: 'dark' },
  { id: 'vesmir', ch: 'S', ink: 'light', link: '#projekty' },
];

export const projects = {
  lead: { id: 'space', img: 'space', url: 'https://makeworks-urbio.github.io/3D_space/', live: true },
  second: { id: 'flight', img: 'flight' },
  apps: [
    { id: 'posta', img: 'posta' },
    { id: 'shotroom', img: 'shotroom' },
  ],
  webs: [
    { id: 'wfg', img: 'wfg', name: 'WebFotoGrafika', url: WFG },
    { id: 'pc', img: 'opc', name: 'Opravím počítač', url: PC },
    { id: 'bq', img: 'bq', name: 'Balance Quelle', url: 'https://balance-quelle.com' },
    { id: 'kw', img: 'kw', name: 'Das Kartoffelwerk', url: 'https://das-kartoffelwerk.de' },
    { id: 'pw', img: 'pw', name: 'Petra Wallner', url: 'https://petrawallner.eu' },
    { id: 'genex', img: 'genex', name: 'GENEX VS', url: 'https://genexvs.cz' },
  ],
};

export const langs = {
  cs: {
    path: '', name: 'Čeština',
    title: 'MakeWorks – Technology & Creative Studio',
    desc: 'Weby, aplikace, foto, video, tisk, IT servis a 3D experimenty. Dílna, kde každé písmeno funguje.',
    skip: 'Přeskočit na projekty', nav: { work: 'Projekty', contact: 'Kontakt', langs: 'Jazyk' },
    power: ['Pozastavit animace', 'Spustit animace'],
    h1: 'Technologie. Kreativita. Funkční řešení.',
    intro: 'Tvořím věci, které fungují. Klikněte na kterékoli písmeno.',
    tiles: ['Video', 'Automatizace', 'Aplikace', 'IT servis', 'Weby', 'Foto', 'Grafika a tisk', 'Postprodukce', '3D a vesmír'],
    stops: [
      ['Krátká videa, která mají spád.', 'Natočím, sestříhám a předám ve formátu pro web i sociální sítě. Od záběrů z provozovny po smyčku na úvodní stránku.'],
      ['Ať se opakovaná práce dělá sama.', 'Postavím nástroj, který za vás třídí, přepisuje, počítá nebo hlídá. Umělou inteligenci zapojím tam, kde opravdu ušetří čas.'],
      ['Aplikace podle vás, ne podle šablony.', 'Od nápadu k běžící webové aplikaci. Programuju s pomocí AI, takže první verzi máte v ruce brzy a ladíme ji společně.', 'Podívejte se na ukázky'],
      ['Počítače, které zase běží.', 'Zrychlení, odvirování, nový systém, domácí síť. Přijedu k vám na Blansko a Boskovicko, nebo mi počítač přivezete.', 'opravimpocitac.cz'],
      ['Weby pro lidi, kteří mají jinou práci.', 'Navrhnu, nafotím, napíšu, postavím a pak se o web starám. Vy se věnujete svým zákazníkům.', 'webfotografika.cz'],
      ['Nejdřív se dívám, pak mačkám spoušť.', 'Fotím provozovny, lidi a produkty. Přijedu za vámi a hotové snímky předám připravené pro web i tisk.'],
      ['Od loga po vizitku v ruce.', 'Vizitky, letáky, katalogy, polepy. Data připravím tak, aby barvy na papíře seděly s tím, co jste schválili na obrazovce.'],
      ['Polovina fotky vzniká až u monitoru.', 'Barvy, retuš, výřezy, skládání vrstev. Z dobrého snímku udělám ten, který chcete mít na titulní straně.'],
      ['A po práci stavím vesmír.', 'Ve volnu tvořím 3D světy, které běží přímo v prohlížeči. Sluneční soustavu v reálném čase nebo letadlo nad Evropou.', 'Spustit projekty'],
    ],
    work: {
      h: 'Co už běží',
      space: ['Sluneční soustava 3D', 'Planety, měsíce, sondy i nejbližší hvězdy na svých skutečných místech, právě teď. Přibližte si Prahu nebo odleťte ke galaxii v Andromedě.', 'Spustit tady', 'Otevřít v novém okně', 'Zavřít'],
      flight: ['Letecký simulátor Evropa', 'Vzlet, klapky, podvozek a přistání nad satelitní mapou Evropy. Zatím ho ladím v dílně, veřejná verze přijde. Obrázek je ilustrace.', 'Ve vývoji'],
      apps: 'Aplikace',
      app: {
        posta: ['Pošta', 'E-mailový klient pro Mac. Všechny účty v jedné schránce, štítky, pravidla a zprávy, které se vrátí, až na ně budete mít čas. Zprávy na obrázku jsou smyšlené.'],
        shotroom: ['ShotRoom', 'Správce a prohlížeč fotografií pro Mac. Fotky v něm ohodnotíte hvězdičkami, označíte štítky a klíčovými slovy a roztřídíte do kolekcí. Zvládne i RAW, PSD a video.'],
      },
      webs: 'Weby', visit: 'Otevřít web',
      desc: { wfg: 'Moje služba pro živnostníky a malé firmy: web, fotky a grafika od jednoho člověka.', pc: 'Můj servis počítačů pro Blansko, Boskovice a okolí.', bq: 'Pilates, jóga, reiki a masáže. Vícejazyčný web.', kw: 'Restaurace v německém Landsbergu, kde se všechno točí kolem brambor.', pw: 'Osobní web zpěvačky s diskografií a fan shopem.', genex: 'Velkoobchod s domácími potřebami a varným sklem SIMAX.' },
      next: ['Další kus je na ponku.', 'Tohle místo je volné. Třeba pro ten váš.'],
    },
    contact: {
      h: 'Co má začít fungovat u vás?', p: 'Napište nebo zavolejte. Mluvíte rovnou s tím, kdo to udělá. Najdete mě v Olomučanech u Blanska.',
      mail: 'Napsat e-mail', call: 'Zavolat', film: 'Písmena MAKEWORKS jako stroje v pohybu',
    },
    foot: 'Textury planet: Solar System Scope (CC BY 4.0). Snímky a video ve strojích a ilustrace simulátoru vytvořené v Kling AI.',
  },
  en: {
    path: 'en/', name: 'English',
    title: 'MakeWorks – Technology & Creative Studio',
    desc: 'Websites, apps, photo, video, print, IT support and 3D experiments. A workshop where every letter works.',
    skip: 'Skip to projects', nav: { work: 'Projects', contact: 'Contact', langs: 'Language' },
    power: ['Pause animations', 'Play animations'],
    h1: 'Technology. Creativity. Solutions that work.',
    intro: 'I make things that work. Click any letter.',
    tiles: ['Video', 'Automation', 'Apps', 'IT support', 'Websites', 'Photo', 'Design and print', 'Post-production', '3D and space'],
    stops: [
      ['Short videos that keep moving.', 'I shoot, cut and deliver in the formats your website and social channels need. From footage of your shop to a loop for the home page.'],
      ['Let repetitive work do itself.', 'I build tools that sort, transcribe, calculate or keep watch for you. I bring in AI where it genuinely saves time.'],
      ['Apps shaped around you, not a template.', 'From an idea to a running web app. I code with AI, so you hold a first version early and we refine it together.', 'See the examples'],
      ['Computers that run again.', 'Speed-ups, virus removal, a fresh system, home networks. I come to you around Blansko and Boskovice, or you bring the machine to me.', 'opravimpocitac.cz'],
      ['Websites for people with other work to do.', 'I design, photograph, write and build it, then look after it. You look after your customers.', 'webfotografika.cz'],
      ['First I look, then I press the shutter.', 'I photograph places, people and products. I come to you and hand over finished pictures, ready for web and print.'],
      ['From the logo to the card in your hand.', 'Business cards, flyers, catalogues, vinyl lettering. I prepare the files so the colours on paper match the ones you approved on screen.'],
      ['Half of a photo happens at the desk.', 'Colour, retouching, cut-outs, layered composites. I turn a good picture into the one you want on the cover.'],
      ['After work, I build space.', 'In my free time I make 3D worlds that run right in the browser. A solar system in real time, or a plane over Europe.', 'Launch the projects'],
    ],
    work: {
      h: 'Already running',
      space: ['Solar System 3D', 'Planets, moons, probes and the nearest stars in their true positions, right now. Zoom in on Prague or fly out to the Andromeda galaxy. The interface is in Czech.', 'Launch it here', 'Open in a new window', 'Close'],
      flight: ['Flight Simulator Europe', 'Take-off, flaps, landing gear and touchdown over a satellite map of Europe. Still being tuned in the workshop, with a public version to come. The picture is an illustration.', 'In development'],
      apps: 'Apps',
      app: {
        posta: ['Pošta', 'An email client for Mac. All accounts in one inbox, labels, rules and messages that come back when you have time for them. The interface is in Czech and the messages in the picture are made up.'],
        shotroom: ['ShotRoom', 'A photo manager and viewer for Mac. Rate photos with stars, tag them with labels and keywords and sort them into collections. It handles RAW, PSD and video too. The interface is in Czech.'],
      },
      webs: 'Websites', visit: 'Open website',
      desc: { wfg: 'My service for sole traders and small firms: website, photos and graphics from one person.', pc: 'My computer repair service for Blansko, Boskovice and the area.', bq: 'Pilates, yoga, reiki and massage. A multilingual website.', kw: 'A restaurant in Landsberg, Germany, where everything revolves around the potato.', pw: 'A singer’s personal website with discography and fan shop.', genex: 'A Czech wholesaler of household goods and SIMAX heat-resistant glass.' },
      next: ['The next piece is on the bench.', 'This spot is free. Perhaps for yours.'],
    },
    contact: {
      h: 'What should start working for you?', p: 'Write or call. You talk directly to the person who does the work. I’m based in Olomučany near Blansko in the Czech Republic.',
      mail: 'Send an email', call: 'Call', film: 'The MAKEWORKS letters as machines in motion',
    },
    foot: 'Planet textures: Solar System Scope (CC BY 4.0). Pictures and video inside the machines and the simulator illustration created with Kling AI.',
  },
  de: {
    path: 'de/', name: 'Deutsch',
    title: 'MakeWorks – Technology & Creative Studio',
    desc: 'Websites, Apps, Foto, Video, Druck, IT-Service und 3D-Experimente. Eine Werkstatt, in der jeder Buchstabe funktioniert.',
    skip: 'Zu den Projekten springen', nav: { work: 'Projekte', contact: 'Kontakt', langs: 'Sprache' },
    power: ['Animationen anhalten', 'Animationen starten'],
    h1: 'Technik. Kreativität. Lösungen, die funktionieren.',
    intro: 'Ich mache Dinge, die laufen. Klicken Sie auf einen Buchstaben.',
    tiles: ['Video', 'Automation', 'Apps', 'IT-Service', 'Websites', 'Foto', 'Grafik und Druck', 'Postproduktion', '3D und Weltraum'],
    stops: [
      ['Kurze Videos mit Tempo.', 'Ich drehe, schneide und liefere im passenden Format für Website und Social Media. Von Aufnahmen aus Ihrem Betrieb bis zum Loop für die Startseite.'],
      ['Routine, die sich selbst erledigt.', 'Ich baue Werkzeuge, die für Sie sortieren, übertragen, rechnen oder überwachen. KI setze ich dort ein, wo sie wirklich Zeit spart.'],
      ['Apps nach Maß, nicht nach Vorlage.', 'Von der Idee zur laufenden Web-App. Ich programmiere mit KI, darum haben Sie früh eine erste Version, die wir gemeinsam verfeinern.', 'Beispiele ansehen'],
      ['Computer, die wieder laufen.', 'Beschleunigen, Viren entfernen, neues System, Heimnetz. Rund um Blansko und Boskovice komme ich zu Ihnen, oder Sie bringen das Gerät vorbei.', 'opravimpocitac.cz'],
      ['Websites für Leute, die anderes zu tun haben.', 'Ich gestalte, fotografiere, texte und baue sie, danach pflege ich sie. Sie kümmern sich um Ihre Kunden.', 'webfotografika.cz'],
      ['Erst schaue ich, dann drücke ich ab.', 'Ich fotografiere Betriebe, Menschen und Produkte. Ich komme zu Ihnen und übergebe fertige Bilder für Web und Druck.'],
      ['Vom Logo bis zur Visitenkarte in der Hand.', 'Visitenkarten, Flyer, Kataloge, Beschriftungen. Die Druckdaten bereite ich so vor, dass die Farben auf Papier zu dem passen, was Sie am Bildschirm freigegeben haben.'],
      ['Das halbe Foto entsteht am Monitor.', 'Farben, Retusche, Freisteller, Montagen. Aus einem guten Bild mache ich das, das Sie auf der Titelseite haben wollen.'],
      ['Nach Feierabend baue ich das All.', 'In meiner Freizeit entstehen 3D-Welten, die direkt im Browser laufen. Ein Sonnensystem in Echtzeit oder ein Flugzeug über Europa.', 'Projekte starten'],
    ],
    work: {
      h: 'Was schon läuft',
      space: ['Sonnensystem 3D', 'Planeten, Monde, Sonden und die nächsten Sterne an ihren echten Positionen, genau jetzt. Zoomen Sie auf Prag oder fliegen Sie zur Andromedagalaxie. Die Oberfläche ist auf Tschechisch.', 'Hier starten', 'In neuem Fenster öffnen', 'Schließen'],
      flight: ['Flugsimulator Europa', 'Start, Klappen, Fahrwerk und Landung über einer Satellitenkarte Europas. Noch in der Werkstatt, eine öffentliche Version folgt. Das Bild ist eine Illustration.', 'In Entwicklung'],
      apps: 'Apps',
      app: {
        posta: ['Pošta', 'Ein E-Mail-Programm für den Mac. Alle Konten in einem Posteingang, Labels, Regeln und Nachrichten, die wiederkommen, wenn Sie Zeit dafür haben. Die Oberfläche ist auf Tschechisch, die Nachrichten im Bild sind erfunden.'],
        shotroom: ['ShotRoom', 'Fotoverwaltung und Bildbetrachter für den Mac. Fotos mit Sternen bewerten, mit Etiketten und Stichwörtern versehen und in Sammlungen ordnen. Auch RAW, PSD und Video. Die Oberfläche ist auf Tschechisch.'],
      },
      webs: 'Websites', visit: 'Website öffnen',
      desc: { wfg: 'Mein Angebot für Selbstständige und kleine Firmen: Website, Fotos und Grafik aus einer Hand.', pc: 'Mein Computerservice für Blansko, Boskovice und Umgebung.', bq: 'Pilates, Yoga, Reiki und Massage. Eine mehrsprachige Website.', kw: 'Ein Restaurant in Landsberg, in dem sich alles um die Kartoffel dreht.', pw: 'Persönliche Website einer Sängerin mit Diskografie und Fanshop.', genex: 'Tschechischer Großhandel für Haushaltswaren und hitzebeständiges SIMAX-Glas.' },
      next: ['Das nächste Stück liegt auf der Werkbank.', 'Dieser Platz ist frei. Vielleicht für Ihres.'],
    },
    contact: {
      h: 'Was soll bei Ihnen in Gang kommen?', p: 'Schreiben Sie oder rufen Sie an. Sie sprechen direkt mit dem, der die Arbeit macht. Zu Hause bin ich in Olomučany bei Blansko in Tschechien.',
      mail: 'E-Mail schreiben', call: 'Anrufen', film: 'Die Buchstaben MAKEWORKS als bewegte Maschinen',
    },
    foot: 'Planetentexturen: Solar System Scope (CC BY 4.0). Bilder und Video in den Maschinen und die Simulator-Illustration mit Kling AI erstellt.',
  },
};
