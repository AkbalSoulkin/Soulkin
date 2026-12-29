/*
 * Soulkin — aanvullend bronnenoverzicht (EN / NL / TR / JP / RU).
 * Laden na languages/sources_*.js en vóór script.js.
 * Behoudt de bestaande titels en teksten. Verandert geen berekeningen.
 */
(() => {
  "use strict";

  const pages = {
    en: typeof sources_en !== "undefined" ? sources_en : null,
    nl: typeof sources_nl !== "undefined" ? sources_nl : null,
    tr: typeof sources_tr !== "undefined" ? sources_tr : null,
    jp: typeof sources_jp !== "undefined" ? sources_jp : null,
    ru: typeof sources_ru !== "undefined" ? sources_ru : null
  };

  const links = {
    maya: ["Smithsonian — Living Maya Time: The Calendar System", "https://maya.nmai.si.edu/calendar/calendar-system"],
    thompson: ["J. Eric S. Thompson — Maya Hieroglyphic Writing: An Introduction", "https://wellcomecollection.org/works/fjatk9ux"],
    calleman: ["Carl Johan Calleman — The Mayan Calendar and the Transformation of Consciousness (2004)", "https://iucat.iu.edu/iub/5763142"],
    heard: ["Gerald Heard — The Five Ages of Man: The Psychology of Human History (1963)", "https://www.huntington.org/collections/lib-616878"],
    dreamspell: ["Foundation for the Law of Time — Introduction to Galactic Consciousness", "https://lawoftime.org/wp-content/uploads/Introduction-to-Galactic-Consciousness.pdf"],
    iching: ["Yijing / I Ching — Book of Changes (Chinese Text Project)", "https://ctext.org/book-of-changes"],
    enneagram: ["The Enneagram Institute — Type Descriptions", "https://www.enneagraminstitute.com/type-descriptions/"],
    solar: ["NASA GSFC — Five Millennium Catalog of Solar Eclipses", "https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html"],
    lunar: ["NASA GSFC — Five Millennium Catalog of Lunar Eclipses", "https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html"],
    saros: ["Fred Espenak — Eclipses and the Saros", "https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros.html"],
    swiss: ["Astrodienst — Swiss Ephemeris", "https://github.com/aloistr/swisseph"],
    jpl: ["Park, Folkner, Williams & Boggs (2021) — The JPL Planetary and Lunar Ephemerides DE440 and DE441", "https://ssd.jpl.nasa.gov/doc/de440_de441.html"],
    dresden: ["Justeson & Lowry (2025) — The design and reconstructible history of the Mayan eclipse table of the Dresden Codex", "https://doi.org/10.1126/sciadv.adt9039"],
    ipa: ["International Phonetic Association — IPA Chart", "https://www.internationalphoneticassociation.org/content/chart"],
    espeak: ["eSpeak NG", "https://github.com/espeak-ng/espeak-ng"],
    kokoro: ["Hexgrad — Kokoro-82M", "https://huggingface.co/hexgrad/Kokoro-82M"],
    toucan: ["IMS-Toucan — University of Stuttgart", "https://github.com/DigitalPhonetics/IMS-Toucan"],
    milankovitch: ["NASA — Milankovitch (Orbital) Cycles and Their Role in Earth's Climate", "https://science.nasa.gov/science-research/earth-science/climate-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/"]
  };

  // Elke taal gebruikt exact dezelfde links en bronvermeldingen.
  // De verklarende teksten maken onderscheid tussen gegevens, inspiratie,
  // vergelijkingsmateriaal en experimenteel onderzoek.
  const text = {
    en: {
      title: "Additional sources and references",
      intro: "The following references document the background, astronomical data and tools used in the development of Soulkin. They do not establish the proposed symbolic correspondences as historical or scientific facts.",
      sections: [
        ["Maya calendar and inspiration", [
          ["maya thompson calleman", "Further reading for the calendar structure and modern interpretation discussed above."],
          ["heard", "Inspiration for the project's subtitle and its reflective approach to stages of development."],
          ["dreamspell", "A modern comparative reference for the names of the twenty solar seals and their symbolic relationships, associated with José and Lloydine Argüelles. Dreamspell is distinct from the historical Maya calendar."]
        ]],
        ["Astronomical data — Eclipse, Saros and Mirror", [
          ["solar lunar", "Eclipse Predictions by Fred Espenak and Jean Meeus (NASA GSFC). NASA catalog entries are retained where available."],
          ["swiss jpl", "Swiss Ephemeris 2.10.04 (Astrodienst), using compressed JPL DE441 ephemeris data, supplies the earlier model-calculated eclipses."],
          ["saros", "Background for the Saros recurrence of approximately 6,585.3 days."],
          ["dresden", "Research on the 405-month eclipse table of the Dresden Codex. Soulkin's experimental Mirror comparison uses a fixed interval of 11,960 days (46 × 260), not a guarantee of an eclipse or a mirrored path."]
        ], "The expanded catalog covers 11 August −3113 through 20 January 2282 (astronomical year numbering, proleptic Gregorian calendar). It contains calculated events, not a record of historical observations. Dates use Terrestrial Time (TT), not local visibility. Earlier Swiss Ephemeris entries have no catalogued Saros or gamma values."],
        ["Symbolic comparison", [
          ["iching", "A reference for the classical Chinese tradition of yin, yang, trigrams and 64 hexagrams."],
          ["enneagram", "A reference for the nine personality-type descriptions."]
        ], "The binary arrangements, mappings of the nine G positions to Enneagram types, the thirteen tones, chakra relationships and their interpretations are Soulkin's own model. They are intended for reflection, not diagnosis."],
        ["Language and experimental speech synthesis", [
          ["ipa", "Reference for the phonetic inventory and pronunciation symbols."],
          ["espeak", "Speech-synthesis and phoneme-mapping experiments."],
          ["kokoro toucan", "Neural speech synthesis models evaluated in earlier listening tests."]
        ], "Speech generation and individual sound mappings are still experimental."],
        ["Further cycle research", [
          ["milankovitch", "Scientific background for the exploratory comparison with long-term orbital cycles."]
        ], "Such comparisons are research questions, not evidence that these cycles are governed by the Soulkin model."]
      ]
    },
    nl: {
      title: "Aanvullende bronnen en referenties",
      intro: "De volgende referenties documenteren de achtergrond, astronomische gegevens en hulpmiddelen bij de ontwikkeling van Soulkin. Zij vormen geen historisch of wetenschappelijk bewijs voor de voorgestelde symbolische verbanden.",
      sections: [
        ["Maya-kalender en inspiratie", [
          ["maya thompson calleman", "Naslagwerken voor de hierboven beschreven kalenderstructuur en moderne interpretatie."],
          ["heard", "Inspiratie voor de ondertitel van het project en de reflectie op ontwikkelingsfasen."],
          ["dreamspell", "Moderne vergelijkingsbron voor de namen van de twintig zonnezegels en hun symbolische relaties, verbonden aan José en Lloydine Argüelles. Dreamspell is niet hetzelfde als de historische Maya-kalender."]
        ]],
        ["Astronomische gegevens — Eclipsen, Saros en Spiegel", [
          ["solar lunar", "Eclipse Predictions by Fred Espenak and Jean Meeus (NASA GSFC). Waar beschikbaar blijven de gegevens uit de NASA-catalogus behouden."],
          ["swiss jpl", "Swiss Ephemeris 2.10.04 (Astrodienst), met gecomprimeerde JPL DE441-efemeriden, levert de eerder gelegen, modelmatig berekende eclipsen."],
          ["saros", "Achtergrond bij de Saros-periode van ongeveer 6.585,3 dagen."],
          ["dresden", "Onderzoek naar de eclipsentabel van 405 maanmaanden in de Codex van Dresden. De experimentele spiegelvergelijking in Soulkin gebruikt een vast interval van 11.960 dagen (46 × 260), geen garantie op een eclips of een gespiegeld eclipsenpad."]
        ], "De uitgebreide catalogus loopt van 11 augustus −3113 tot en met 20 januari 2282 (astronomische jaartelling, proleptische Gregoriaanse kalender). De gegevens betreffen berekende gebeurtenissen, geen register van historische waarnemingen. De datums zijn gebaseerd op Terrestrial Time (TT), niet op lokale zichtbaarheid. De eerdere Swiss Ephemeris-vermeldingen hebben geen gecatalogiseerde Saros- of gammawaarden."],
        ["Symbolische vergelijkingen", [
          ["iching", "Naslagbron voor de klassieke Chinese traditie van yin, yang, trigrammen en 64 hexagrammen."],
          ["enneagram", "Naslagbron voor de beschrijvingen van de negen persoonlijkheidstypen."]
        ], "De binaire ordeningen, de koppeling van de negen G-posities aan enneagramtypen, de dertien tonen, de chakrarelaties en de bijbehorende interpretaties vormen het eigen model van Soulkin. Ze dienen ter reflectie, niet als diagnose."],
        ["Taal en experimentele spraaksynthese", [
          ["ipa", "Referentie voor de fonetische inventaris en uitspraaksymbolen."],
          ["espeak", "Experimenten met spraaksynthese en het koppelen van fonemen."],
          ["kokoro toucan", "Neurale spraakmodellen die tijdens eerdere luistertests zijn onderzocht."]
        ], "De spraakgeneratie en de koppeling van afzonderlijke klanken zijn nog experimenteel."],
        ["Verder cyclisch onderzoek", [
          ["milankovitch", "Wetenschappelijke achtergrond bij de verkennende vergelijking met langetermijncycli van de aardbaan."]
        ], "Deze vergelijkingen zijn onderzoeksvragen, geen bewijs dat deze cycli door het Soulkin-model worden bepaald."]
      ]
    },
    tr: {
      title: "Ek kaynaklar ve başvuru eserleri",
      intro: "Aşağıdaki kaynaklar Soulkin'in geliştirilmesindeki arka planı, astronomik verileri ve kullanılan araçları belgeler. Önerilen simgesel bağlantıların tarihsel ya da bilimsel birer olgu olduğunu kanıtlamaz.",
      sections: [
        ["Maya takvimi ve esin kaynakları", [
          ["maya thompson calleman", "Yukarıda açıklanan takvim yapısı ve modern yorum için başvuru eserleri."],
          ["heard", "Projenin alt başlığı ve gelişim evreleri üzerine düşünme yaklaşımı için esin kaynağı."],
          ["dreamspell", "José ve Lloydine Argüelles ile ilişkili yirmi güneş mührünün adları ve simgesel ilişkileri için modern bir karşılaştırma kaynağı. Dreamspell, tarihsel Maya takviminden farklıdır."]
        ]],
        ["Astronomik veriler — Tutulma, Saros ve Ayna", [
          ["solar lunar", "Eclipse Predictions by Fred Espenak and Jean Meeus (NASA GSFC). Mevcut olduğu yerlerde NASA kataloğunun kayıtları korunur."],
          ["swiss jpl", "Astrodienst'in Swiss Ephemeris 2.10.04 yazılımı, sıkıştırılmış JPL DE441 efemeris verileriyle daha eski tutulmaların model tabanlı hesaplamalarını sağlar."],
          ["saros", "Yaklaşık 6.585,3 günlük Saros dönemine ilişkin arka plan."],
          ["dresden", "Dresden Kodeksi'ndeki 405 kameri aylık tutulma tablosu üzerine araştırma. Soulkin'in deneysel Ayna karşılaştırması 11.960 günlük (46 × 260) sabit bir aralık kullanır; tutulma veya ayna simetrili bir tutulma izi garantisi değildir."]
        ], "Genişletilmiş katalog 11 Ağustos −3113 ile 20 Ocak 2282 arasını kapsar (astronomik yıl numaralandırması, proleptik Gregoryen takvim). Bunlar hesaplanmış olaylardır, tarihsel gözlemlerin kaydı değildir. Tarihler Yer Zamanına (TT) dayanır; yerel görünürlüğü göstermez. Daha eski Swiss Ephemeris kayıtları kataloglanmış Saros veya gama değerleri içermez."],
        ["Simgesel karşılaştırmalar", [
          ["iching", "Yin, yang, trigramlar ve 64 heksagramdan oluşan klasik Çin geleneği için kaynak."],
          ["enneagram", "Dokuz kişilik tipinin açıklamaları için başvuru kaynağı."]
        ], "İkili düzenler, dokuz G konumunun Enneagram tipleriyle eşleştirilmesi, on üç ton, çakra ilişkileri ve yorumları Soulkin'in özgün modeline aittir. Tanı koymak için değil, düşünmek için tasarlanmıştır."],
        ["Dil ve deneysel konuşma sentezi", [
          ["ipa", "Fonetik envanter ve telaffuz işaretleri için kaynak."],
          ["espeak", "Konuşma sentezi ve fonem eşleştirme deneyleri."],
          ["kokoro toucan", "Önceki dinleme testlerinde değerlendirilen sinir ağı tabanlı konuşma modelleri."]
        ], "Konuşma üretimi ve tek tek seslerin eşleştirilmesi henüz deneysel aşamadadır."],
        ["Diğer döngü araştırmaları", [
          ["milankovitch", "Dünya'nın yörüngesindeki uzun dönemli döngülerle yapılan keşif amaçlı karşılaştırmanın bilimsel arka planı."]
        ], "Bu karşılaştırmalar birer araştırma sorusudur; döngülerin Soulkin modeli tarafından belirlendiğinin kanıtı değildir."]
      ]
    },
    jp: {
      title: "追加の出典と参考資料",
      intro: "以下の資料は、Soulkinの開発における背景、天文データ、使用したツールを示すものです。提案されている象徴的な対応関係を歴史的・科学的事実として証明するものではありません。",
      sections: [
        ["マヤ暦と着想", [
          ["maya thompson calleman", "上記の暦の構造と現代的な解釈に関する参考資料です。"],
          ["heard", "プロジェクトの副題と発達の段階を考察する方法の着想源です。"],
          ["dreamspell", "ホセおよびロイディーン・アグエイアスに関連する20の太陽の紋章の名称と象徴的な関係についての現代的な比較資料です。ドリームスペルは歴史的なマヤ暦とは異なります。"]
        ]],
        ["天文データ — 日食・月食、サロス、ミラー", [
          ["solar lunar", "Eclipse Predictions by Fred Espenak and Jean Meeus (NASA GSFC)。利用できる範囲ではNASAのカタログの記録を保持しています。"],
          ["swiss jpl", "AstrodienstのSwiss Ephemeris 2.10.04と圧縮されたJPL DE441天体暦データを使用し、より古い日食・月食をモデルに基づいて計算しています。"],
          ["saros", "約6,585.3日のサロス周期に関する背景資料です。"],
          ["dresden", "ドレスデン絵文書の405朔望月にわたる食の表に関する研究です。Soulkinの実験的なミラー比較は11,960日（46 × 260）の固定間隔を用いますが、食の発生や鏡像のような食の経路を保証するものではありません。"]
        ], "拡張カタログは−3113年8月11日から2282年1月20日までを対象とします（天文学的紀年法、先発グレゴリオ暦）。計算された現象であり、歴史的な観測記録ではありません。日付は地球時（TT）に基づき、特定地点での観測可能性を示すものではありません。初期のSwiss Ephemerisの記録には、カタログ上のサロス番号やガンマ値がありません。"],
        ["象徴的な比較", [
          ["iching", "陰陽、八卦、64卦に関する中国の古典的伝統の参考資料です。"],
          ["enneagram", "9つの性格タイプの説明に関する参考資料です。"]
        ], "二進法による配置、9つのGの位置とエニアグラムの対応、13のトーン、チャクラの関係、およびその解釈はSoulkin独自のモデルです。診断ではなく、内省のためのものです。"],
        ["言語と実験的な音声合成", [
          ["ipa", "音素の一覧と発音記号の参考資料です。"],
          ["espeak", "音声合成と音素の対応付けの実験に使用しています。"],
          ["kokoro toucan", "以前の聴取テストで評価したニューラル音声合成モデルです。"]
        ], "音声生成と個々の音の対応付けは、まだ実験段階にあります。"],
        ["その他の周期研究", [
          ["milankovitch", "地球の軌道の長期的な周期との探索的な比較に関する科学的背景資料です。"]
        ], "これらの比較は研究課題であり、各周期がSoulkinのモデルに従うことの証明ではありません。"]
      ]
    },
    ru: {
      title: "Дополнительные источники и литература",
      intro: "Следующие материалы описывают предпосылки, астрономические данные и инструменты, использованные при разработке Soulkin. Они не доказывают, что предлагаемые символические соответствия являются историческими или научными фактами.",
      sections: [
        ["Календарь майя и источники вдохновения", [
          ["maya thompson calleman", "Литература о структуре календаря и современных интерпретациях, описанных выше."],
          ["heard", "Источник вдохновения для подзаголовка проекта и размышлений об этапах развития."],
          ["dreamspell", "Современный материал для сравнения названий двадцати солнечных печатей и их символических связей, связанных с Хосе и Ллойдин Аргуэльес. Dreamspell отличается от исторического календаря майя."]
        ]],
        ["Астрономические данные — затмения, сарос и зеркало", [
          ["solar lunar", "Eclipse Predictions by Fred Espenak and Jean Meeus (NASA GSFC). При наличии данных сохраняются записи каталога NASA."],
          ["swiss jpl", "Swiss Ephemeris 2.10.04 (Astrodienst) со сжатыми данными эфемерид JPL DE441 используется для модельного расчёта более ранних затмений."],
          ["saros", "Сведения о периоде сароса, составляющем приблизительно 6 585,3 дня."],
          ["dresden", "Исследование таблицы затмений из 405 лунных месяцев Дрезденского кодекса. Экспериментальное зеркальное сравнение Soulkin использует фиксированный интервал в 11 960 дней (46 × 260), но не гарантирует затмения или зеркальной траектории."]
        ], "Расширенный каталог охватывает период с 11 августа −3113 года по 20 января 2282 года (астрономическая нумерация лет, пролептический григорианский календарь). Это расчётные события, а не список исторических наблюдений. Даты приведены по земному времени (TT) и не определяют местную видимость. Для более ранних записей Swiss Ephemeris не указаны каталожные значения сароса и гаммы."],
        ["Символические сравнения", [
          ["iching", "Источник о классической китайской традиции инь, ян, триграмм и 64 гексаграмм."],
          ["enneagram", "Справочный материал об описаниях девяти типов личности."]
        ], "Двоичные структуры, соответствия девяти позиций G типам эннеаграммы, тринадцать тонов, связи с чакрами и их интерпретации относятся к собственной модели Soulkin. Они предназначены для размышления, а не для диагностики."],
        ["Язык и экспериментальный синтез речи", [
          ["ipa", "Справочный материал для фонетического инвентаря и обозначений произношения."],
          ["espeak", "Эксперименты по синтезу речи и сопоставлению фонем."],
          ["kokoro toucan", "Нейросетевые модели синтеза речи, оценённые в предыдущих тестах на слух."]
        ], "Генерация речи и сопоставление отдельных звуков остаются экспериментальными."],
        ["Дальнейшее исследование циклов", [
          ["milankovitch", "Научная основа для предварительного сравнения с долгосрочными циклами земной орбиты."]
        ], "Подобные сравнения являются исследовательскими вопросами, а не доказательством того, что циклы определяются моделью Soulkin."]
      ]
    }
  };

  const escapeHtml = value => String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const linkHtml = key => {
    const [label, url] = links[key];
    return '<a href="' + escapeHtml(url) +
      '" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;overflow-wrap:anywhere;">' +
      escapeHtml(label) + "</a>";
  };

  const marker = 'id="soulkinSourcesSupplement"';

  function render(t) {
    return '<br><br><section ' + marker + '>' +
      '<strong>' + escapeHtml(t.title) + '</strong><br><br>' +
      escapeHtml(t.intro) +
      t.sections.map(([title, entries, note]) =>
        '<br><br><strong>' + escapeHtml(title) + '</strong><br><br>' +
        entries.map(([keys, description]) =>
          keys.split(" ").map(linkHtml).join("<br>") +
          "<br>" + escapeHtml(description)
        ).join("<br><br>") +
        (note ? "<br><br>" + escapeHtml(note) : "")
      ).join("") + '</section>';
  }

  for (const [language, page] of Object.entries(pages)) {
    if (!page || typeof page.content !== "string" ||
        page.content.includes(marker)) continue;
    page.content += render(text[language]);
  }
})();
