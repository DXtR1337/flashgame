export const MISSIONS = [
    // ========== AKT 1: PODSTAWY PRZETRWANIA (Tutorial) ==========
    {
        id: 1.1,
        act: 1,
        room: 'kitchen',
        title: "1.1: Worek — odcinek pilotażowy",
        description: "Wyrzuć śmieci i załóż nowy worek. Pełna procedura.",
        tasks: [
            { id: 'open_trash', label: 'Inicjuj kontakt z szafką podzlewową', icon: 'PlusCircle', xp: 5, requiredTool: 'bag' },
            { id: 'bind_bag', label: 'Egzorcyzmuj zapach: Zawiąż worek (swipe!)', icon: 'Zap', xp: 10, miniGame: 'swipe', requiredTool: 'bag' },
            { id: 'take_out', label: 'Deleguj odpady do sfery zewnętrznej', icon: 'DoorOpen', xp: 20, requiredTool: 'bag', miniGame: 'swipe' },
            { id: 'new_bag', label: 'Zainstaluj nowy fundament czystości (worek)', icon: 'Trash2', xp: 15, requiredTool: 'bag', miniGame: 'qte' }
        ],
        dialogs: [
            { trigger: 'start', text: "Szymon, ten kosz sam zaraz wyjdzie z kuchni.", sender: "Michał" },
            { trigger: 'open_trash', text: "To jest worek na śmieci, nie trofeum. Otwieraj.", sender: "Michał" },
            { trigger: 'bind_bag', text: "Zawiąż mocno. Ostatnio rozwiązał się na schodach.", sender: "Michał" },
            { trigger: 'take_out', text: "NO. WRÓĆ PO TEN WOREK.", sender: "Michał", delay: 10000 },
            { trigger: 'new_bag', text: "Pierwszy raz widzę jak Szymon zakłada worek. Historyczny moment.", sender: "Bartek" },
            { trigger: 'final', text: "Jedno zadanie. Jeden worek. Trzy godziny. Nowy rekord.", sender: "System" },
        ]
    },
    {
        id: 1.2,
        act: 1,
        room: 'kitchen',
        title: "1.2: Jedno naczynie",
        description: "Umyj jeden talerz, jedną szklankę, jeden widelec.",
        tasks: [
            { id: 'collect', label: 'Zarchiwizuj naczynia w strefie mokrej', icon: 'Search', xp: 10, miniGame: 'sorting' },
            { id: 'scrub', label: 'Degraduj osad do poziomu kwantowego (szoruj)', icon: 'Eraser', xp: 20, requiredTool: 'sponge', miniGame: 'scrub' },
            { id: 'rinse', label: 'Ewakuuj chemię pod bieżącą wodą', icon: 'Droplets', xp: 10, requiredTool: 'sponge', miniGame: 'qte' }
        ],
        dialogs: [
            { trigger: 'start', text: "Czy Ty tu gotowałeś, czy budowałeś bombę biologiczną?", sender: "Bartek" },
            { trigger: 'collect', text: "Te naczynia leżą tu od środy. Dzisiaj jest poniedziałek.", sender: "Michał" },
            { trigger: 'scrub', text: "Szymon szoruje talerz jakby to był jego ostatni egzamin.", sender: "Michał" },
            { trigger: 'rinse', text: "A moje kubki też umyjesz?", sender: "Bartek" },
            { trigger: 'final', text: "Jedno naczynie umyte. Zostało jakieś... trzydzieści.", sender: "System" },
        ]
    },
    {
        id: 1.3,
        act: 1,
        room: 'kitchen',
        title: "1.3: Blat operacyjny",
        description: "Wyczyść okruchy i plamy z kawy.",
        tasks: [
            { id: 'clear_items', label: 'Zdejmij przedmioty z blatu', icon: 'LayoutGrid', xp: 15, miniGame: 'qte' },
            { id: 'wipe_crumbs', label: 'Zmieć okruchy', icon: 'Wind', xp: 20, requiredTool: 'broom', miniGame: 'sweep' },
            { id: 'dry_cloth', label: 'Wytrzyj do sucha', icon: 'Sun', xp: 15, requiredTool: 'sponge', miniGame: 'scrub' }
        ],
        dialogs: [
            { trigger: 'start', text: "Ten blat pamięta czasy, kiedy był czysty. Dawno temu.", sender: "Michał" },
            { trigger: 'clear_items', text: "Te rzeczy na blacie nie są dekoracją? Mógł powiedzieć wcześniej.", sender: "Szymon" },
            { trigger: 'wipe_crumbs', text: "Okruchy tak stare, że mają własny ekosystem.", sender: "Michał" },
            { trigger: 'final', text: "Blat jest czysty. Michał nie wierzy własnym oczom.", sender: "System" },
        ]
    },

    // ========== AKT 2: KUCHNIA NA POWAŻNIE ==========
    {
        id: 2.1,
        act: 2,
        room: 'kitchen',
        title: "2.1: Gotowanie i co dalej",
        description: "Kuchnia po obiedzie. Gorące garnki i tłuszcz.",
        tasks: [
            { id: 'turn_off', label: 'Wyłącz kuchenkę (Safety!)', icon: 'Zap', xp: 10, miniGame: 'qte' },
            { id: 'clean_fat', label: 'Eksmituj tłuszcz za pomocą chemii (płyn)', icon: 'Shield', xp: 40, requiredTool: 'detergent', miniGame: 'scrub' },
            { id: 'sweep_floor', label: 'Zamieć obierki z podłogi', icon: 'Wind', xp: 20, requiredTool: 'broom', miniGame: 'sweep' }
        ],
        complications: ['cat_on_counter'],
        dialogs: [
            { trigger: 'start', text: "Kuchenka świeci. Od dwóch dni. Szymon myślał, że się sama wyłączy.", sender: "Michał" },
            { trigger: 'turn_off', text: "Myślałem że świeci się dla nastroju.", sender: "Szymon" },
            { trigger: 'clean_fat', text: "Ten tłuszcz jest starszy niż Twoja motywacja do sprzątania.", sender: "Michał" },
            { trigger: 'sweep_floor', text: "Słyszę zamiatanie. Chyba mam halucynacje.", sender: "Bartek" },
            { trigger: 'final', text: "Kuchnia przeżyła. Ledwo, ale przeżyła.", sender: "System" }
        ]
    },
    {
        id: 2.2,
        act: 2,
        room: 'kitchen',
        title: "2.2: Zmywarkowy Tetris",
        description: "Rozładuj czyste, załaduj brudne. Puzzle 3D.",
        tasks: [
            { id: 'unload', label: 'Rozładuj na WŁAŚCIWE miejsca', icon: 'Grid', xp: 40, miniGame: 'sorting' },
            { id: 'load_dirty', label: 'Załaduj brudne (TETRIS)', icon: 'LayoutGrid', xp: 50, miniGame: 'tetris' },
            { id: 'start_wash', label: 'Włącz program (QTE: Refleks!)', icon: 'Play', xp: 10, miniGame: 'qte' }
        ],
        dialogs: [
            { trigger: 'start', text: "Zmywarka. Puzzle 3D. Szymon myślał, że to dekoracja.", sender: "Michał" },
            { trigger: 'unload', text: "Szymon nie wiedział że zmywarka ma też WYŁADOWYWANIE.", sender: "System" },
            { trigger: 'load_dirty', text: "Talerze idą NA DÓŁ. Kubki DO GÓRY. To nie jest filozofia.", sender: "Michał" },
            { trigger: 'start_wash', text: "Szymon włącza zmywarkę. Pierwszy raz samodzielnie. Mama byłaby dumna.", sender: "Michał" },
            { trigger: 'final', text: "Zmywarka działa. Szymon jest w szoku.", sender: "System" }
        ]
    },
    {
        id: 2.3,
        act: 2,
        room: 'kitchen',
        title: "2.3: Lodówka grozy",
        description: "Przegląd dat ważności i pleśni.",
        tasks: [
            { id: 'check_dates', label: 'Sprawdź daty i wyrzuć trupy', icon: 'Search', xp: 30, miniGame: 'fridge_inspect' },
            { id: 'wipe_spills', label: 'Wytrzyj rozlany sos', icon: 'Droplets', xp: 30, requiredTool: 'sponge', miniGame: 'scrub' },
            { id: 'organize', label: 'Uporządkuj półki', icon: 'Archive', xp: 20, miniGame: 'sorting' }
        ],
        achievement: 'life_discoverer',
        dialogs: [
            { trigger: 'start', text: "Otwierasz lodówkę. Coś tam oddycha.", sender: "System" },
            { trigger: 'check_dates', text: "Te banany miały datę ważności z zeszłego roku. Zeszłego.", sender: "Michał" },
            { trigger: 'wipe_spills', text: "Ten sos jest starszy niż nasza umowa najmu.", sender: "Michał" },
            { trigger: 'organize', text: "Moje piwo lepiej zostaw na miejscu.", sender: "Bartek" },
            { trigger: 'final', text: "Lodówka żyje. Przynajmniej nie w sensie biologicznym.", sender: "System" },
        ]
    },

    // ========== AKT 3: ŁAZIENKA - KRAINA ODWAGI ==========
    {
        id: 3.1,
        act: 3,
        room: 'bathroom',
        title: "3.1: Prysznic po Szymonie",
        description: "Włosy, woda, mydło. Nie poślizgnij się.",
        tasks: [
            { id: 'drain_hair', label: 'Eksmisja lokatorów z odpływu (włosy)', icon: 'Shield', xp: 40, requiredTool: 'bag', miniGame: 'qte' },
            { id: 'mop_puddle', label: 'Anihilacja lokalnej powodzi (kałuża)', icon: 'Droplets', xp: 20, requiredTool: 'mop', miniGame: 'balance' },
            { id: 'soap_pickup', label: 'Pojmanie śliskiego uciekiniera (mydło)', icon: 'Zap', xp: 15, miniGame: 'qte' }
        ],
        dialogs: [
            { trigger: 'start', text: "Odpływ. Włosy. Archeologia łazienkowa.", sender: "System" },
            { trigger: 'drain_hair', text: "To nie włosy. To peruka utopiona w odpływie.", sender: "Michał" },
            { trigger: 'mop_puddle', text: "Ta kałuża ma własny kod pocztowy.", sender: "Michał" },
            { trigger: 'soap_pickup', text: "Mydło ucieka szybciej niż Szymon od obowiązków.", sender: "Bartek" },
            { trigger: 'final', text: "Prysznic czyściejszy niż kiedykolwiek. Co prawda nigdy nie był czysty.", sender: "System" },
        ]
    },
    {
        id: 3.2,
        act: 3,
        room: 'bathroom',
        title: "3.2: Sanitarna Ceremonia",
        description: "Toaleta. Brak pytań, tylko czyny. Kamień musi zginąć.",
        boss: 'hard_stain',
        tasks: [
            { id: 'find_brush', label: 'Zlokalizuj Artefakt Czystości (szczotka WC)', icon: 'Search', xp: 10, miniGame: 'qte' },
            { id: 'brush_scrub', label: 'Rytualne szorowanie wnętrza (SZORUJ!)', icon: 'Wind', xp: 50, requiredTool: 'wc_brush', miniGame: 'scrub' },
            { id: 'hard_stain', label: 'PLAMA NIE USTĘPUJE! Szoruj mocniej!', icon: 'Zap', xp: 40, requiredTool: 'wc_brush', miniGame: 'scrub' },
            { id: 'disinfect_rim', label: 'Bariera ochronna: Dezynfekcja obrzeża', icon: 'Shield', xp: 30, requiredTool: 'detergent', miniGame: 'sweep' }
        ],
        dialogs: [
            { trigger: 'start', text: "Szymon staje przed toaletą. To jego Everest.", sender: "System" },
            { trigger: 'find_brush', text: "Szczotka WC odnaleziona za pralką. Jak.", sender: "Michał" },
            { trigger: 'brush_scrub', text: "Szoruj jakbyś szorował swoje sumienie.", sender: "Michał" },
            { trigger: 'hard_stain', text: "JESZCZE RAZ! Ta plama jest silniejsza niż Twoja wola!", sender: "Michał" },
            { trigger: 'disinfect_rim', text: "Szymon dezynfekuje z determinacją człowieka walczącego o życie.", sender: "System" },
            { trigger: 'final', text: "Toaleta lśni. Michał robi zdjęcie jako dowód.", sender: "System" },
        ]
    },
    {
        id: 3.3,
        act: 3,
        room: 'bathroom',
        title: "3.3: Lustro prawdy",
        description: "Spray, wipe, polish. Widzisz tam siebie?",
        tasks: [
            { id: 'spray_mirror', label: 'Użyj sprayu (celuj!)', icon: 'Droplets', xp: 10, requiredTool: 'detergent', miniGame: 'qte' },
            { id: 'polish_mirror', label: 'Poleruj (Ruch okrężny)', icon: 'Sun', xp: 40, miniGame: 'scratch_off', requiredTool: 'sponge' }
        ],
        dialogs: [
            { trigger: 'start', text: "Lustro. Ostatni bastion brudu w łazience. Szymon patrzy w nie i widzi... brud.", sender: "System" },
            { trigger: 'spray_mirror', text: "Szymon celuje sprayem jak snajper. Trafia w ścianę.", sender: "System" },
            { trigger: 'polish_mirror', text: "Poleruj, aż zobaczysz swoje odbicie. Albo chociaż kształt.", sender: "Michał" },
            { trigger: 'final', text: "Lustro jest czyste. Szymon wreszcie widzi siebie. Hmm. Lepiej było z brudem.", sender: "System" }
        ]
    },

    // ========== PLAGA MUCH (Akt Specjalny) ==========
    {
        id: 101,
        act: "PLAGA",
        room: 'kitchen',
        title: "P.1: Źródło",
        cutsceneIntro: true,
        achievement: 'patient_zero',
        tasks: [
            { id: 'check_trash', label: 'Sprawdź kosz', icon: 'Trash2', xp: 5, isRedHerring: true, miniGame: 'qte' },
            { id: 'check_tea', label: 'Sprawdź kubek', icon: 'Coffee', xp: 5, isRedHerring: true },
            { id: 'open_fridge', label: '🎬 OTWÓRZ LODÓWKĘ', icon: 'Refrigerator', xp: 100, miniGame: 'fridge_inspect' }
        ],
        dialogs: [
            { trigger: 'start', text: "Skąd ten bzyczący dźwięk? Coś jest nie tak...", sender: "System" },
            { trigger: 'check_trash', text: "Kosz czysty. Podejrzanie czysty.", sender: "System" },
            { trigger: 'open_fridge', text: "Nie. Nie otwieraj te-", sender: "Michał" }
        ]
    },
    {
        id: 102,
        act: "PLAGA",
        room: 'kitchen',
        title: "P.2: Hazmat Mode",
        hazmatMode: true,
        achievement: 'fridge_phoenix',
        tasks: [
            { id: 'remove_mold', label: 'Usuń spleśniałe banany (Swipe!)', icon: 'Trash2', xp: 40, miniGame: 'swipe' },
            { id: 'disinfect', label: 'Dezynfekcja półki', icon: 'Shield', xp: 30, miniGame: 'scrub' }
        ],
        dialogs: [
            { trigger: 'start', text: "Reklamówki na ręce. Oddychaj przez usta. Gotowy?", sender: "Michał" },
            { trigger: 'remove_mold', text: "To kiedyś były banany. Teraz to forma życia.", sender: "System" },
            { trigger: 'final', text: "Lodówka ocalona. Ale wspomnienia zostają.", sender: "System" }
        ]
    },
    {
        id: 103,
        act: "PLAGA",
        room: 'kitchen',
        title: "P.3: Polowanie",
        combatMode: true,
        achievement: 'exterminator',
        initialFlies: 100,
        tasks: [
            { id: 'vacuum', label: 'ODKURZACZ!', icon: 'Wind', xp: 60 }
        ],
        dialogs: [
            { trigger: 'start', text: "Muchy. Wszędzie. Czas na broń masowego odkurzania.", sender: "System" },
            { trigger: 'final', text: "Cisza. Słodka, bzyczenie-wolna cisza.", sender: "System" }
        ]
    },
    {
        id: 104,
        act: "PLAGA",
        room: 'kitchen',
        title: "P.4: Sprzątanie po bitwie",
        flyOverlay: true,
        achievement: 'dezynfektor',
        tasks: [
            { id: 'collect_dead', label: 'Zbierz martwe muchy', icon: 'Trash2', xp: 50, miniGame: 'sweep' },
            { id: 'wipe_walls', label: 'Wytrzyj ślady po bitwie', icon: 'Droplets', xp: 30, miniGame: 'scrub' }
        ],
        dialogs: [
            { trigger: 'start', text: "Pole bitwy wymaga poszanowania. I odkurzacza.", sender: "Michał" },
            { trigger: 'collect_dead', text: "Szymon zbiera muchy z miną generała po bitwie.", sender: "System" },
            { trigger: 'final', text: "Kuchnia wraca do normy. Cokolwiek 'norma' tu znaczy.", sender: "System" }
        ]
    },
    {
        id: 105,
        act: "PLAGA",
        room: 'kitchen',
        title: "P.5: Trybunał",
        dialogueBoss: true,
        initialTrust: 50,
        tasks: [
            { id: 'explain_self', label: 'Wytłumacz się przed Michałem', icon: 'Target', xp: 200 }
        ]
    },

    // ========== AKT 4: PRZESTRZENIE WSPÓLNE ==========
    {
        id: 4.1,
        act: 4,
        room: 'hallway',
        title: "4.1: Przedpokój Amazon",
        description: "Slalom między butami i kartonami.",
        tasks: [
            { id: 'sort_shoes', label: 'Uporządkuj buty (Puzzle)', icon: 'LayoutGrid', xp: 30, miniGame: 'shoe_puzzle' },
            { id: 'crush_boxes', label: 'Zdepcz kartony (Swipe!)', icon: 'Zap', xp: 20, miniGame: 'swipe' },
            { id: 'hanger_fix', label: 'Wieszak: Efektywne układanie', icon: 'PlusCircle', xp: 20, miniGame: 'balance' }
        ],
        dialogs: [
            { trigger: 'start', text: "Przedpokój wygląda jak magazyn Amazon po trzęsieniu ziemi.", sender: "Michał" },
            { trigger: 'sort_shoes', text: "Cztery pary butów, osiem lokalizacji. Matematyka sprzątania.", sender: "System" },
            { trigger: 'crush_boxes', text: "Hej, w jednym z nich były moje vinyle! ...Kłamię.", sender: "Bartek" },
            { trigger: 'hanger_fix', text: "Ten wieszak pamięta czasy kiedy ludzie wieszali tu kurtki a nie nadzieje.", sender: "System" },
            { trigger: 'final', text: "Przedpokój przejezdny. Można wejść do mieszkania bez alpinistyki.", sender: "Michał" },
        ]
    },
    {
        id: 4.2,
        act: 4,
        room: 'all',
        title: "4.2: Odkurzanie — trasa przeszkód",
        description: "Uciekaj przed kablami, zbieraj LEGO.",
        tasks: [
            { id: 'vacuum_snake', label: 'Prowadź odkurzacz (Snake Mode)', icon: 'Wind', xp: 80, miniGame: 'snake' }
        ],
        dialogs: [
            { trigger: 'start', text: "Odkurzacz. Kable. LEGO. To będzie jak przejście przez pole minowe.", sender: "System" },
            { trigger: 'vacuum_snake', text: "UWAŻAJ NA KABEL OD LAPTOPA!", sender: "Bartek" },
            { trigger: 'final', text: "Podłoga jest czysta. Odkurzacz przeżył. Ty też — ledwo.", sender: "Michał" }
        ]
    },

    // ========== AKT 5: BOSSY ==========
    {
        id: 5.1,
        act: 5,
        room: 'kitchen',
        title: "B.1: Kosz Niekończący się",
        description: "Fale śmieci nadchodzą.",
        tasks: [
            { id: 'trash_waves', label: 'Przetrwaj fale śmieci', icon: 'Trash2', xp: 150, miniGame: 'survival' }
        ],
        dialogs: [
            { trigger: 'start', text: "Śmieci przychodzą falami. Jak tsunami, tylko że śmierdzą.", sender: "System" },
            { trigger: 'trash_waves', text: "Jak na wojnie. Ale gorzej pachnącej.", sender: "Michał" },
            { trigger: 'final', text: "Szymon przeżył koszmarę. Dosłownie. Kosz-marę.", sender: "Michał" }
        ]
    },
    {
        id: 5.2,
        act: 5,
        room: 'bathroom',
        title: "B.2: Łazienka Finałowa",
        description: "Ostateczne starcie z łazienką. Wszystko albo nic.",
        tasks: [
            { id: 'drain_deep', label: 'Głęboka ekstrakcja odpływu', icon: 'Shield', xp: 40, miniGame: 'qte' },
            { id: 'toilet_final', label: 'Finałowe szorowanie tronu', icon: 'Wind', xp: 50, requiredTool: 'wc_brush', miniGame: 'scrub' },
            { id: 'floor_mop', label: 'Mopowanie podłogi (Równowaga!)', icon: 'Droplets', xp: 40, requiredTool: 'mop', miniGame: 'balance' },
            { id: 'mirror_final', label: 'Lustro: Ostateczne polerowanie', icon: 'Sun', xp: 30, requiredTool: 'sponge', miniGame: 'scratch_off' }
        ],
        dialogs: [
            { trigger: 'start', text: "Ta łazienka widziała rzeczy. Czas to naprawić.", sender: "System" },
            { trigger: 'drain_deep', text: "To co Szymon wyciąga z odpływu... lepiej nie opisywać.", sender: "System" },
            { trigger: 'toilet_final', text: "Szoruj jakby od tego zależało Twoje życie. Bo zależy.", sender: "Michał" },
            { trigger: 'floor_mop', text: "Mop tańczy w rękach Szymona. Nie z gracji, a z desperacji.", sender: "System" },
            { trigger: 'mirror_final', text: "Lustro pamięta każdą Twoją wymówkę.", sender: "Michał" },
            { trigger: 'final', text: "Łazienka gotowa na inspekcję. Albo na galerię sztuki.", sender: "Michał" },
        ]
    },
    {
        id: 5.3,
        act: 5,
        room: 'all',
        title: "B.3: Inspekcja Pawła",
        description: "Paweł jest za 5 minut. Szymon siedzi w bankomacie. Czynsz zależy od Ciebie.",
        tasks: [
            { id: 'stall_pawel', label: 'Zagadaj Pawła w przedpokoju — kup czas!', icon: 'MessageSquare', xp: 60, miniGame: 'qte' },
            { id: 'inspection_kitchen', label: 'Inspekcja kuchni — Paweł przesuwa palcem po blacie', icon: 'Coffee', xp: 80, miniGame: 'qte' },
            { id: 'inspection_bathroom', label: 'Inspekcja łazienki — test lustra i toalety', icon: 'Sun', xp: 80, miniGame: 'scrub' },
            { id: 'inspection', label: 'TEST BIAŁEJ RĘKAWICZKI — moment prawdy', icon: 'Check', xp: 140, miniGame: 'balance' }
        ],
        boss: 'pawel',
        dialogs: [
            // Backstory opener — Szymon at ATM, Paweł incoming
            { trigger: 'start', text: "15:48. Szymon dzwoni: 'Jestem w bankomacie, wypłacam 14 tysięcy, to trwa...' Paweł będzie za 2 minuty.", sender: "System" },
            { trigger: 'start', text: "Kontrakt był na 10:00. Szymon obudził się o 14:00. Wywalił się ze śmieciami na schodach. A teraz — bankomat.", sender: "Michał" },
            { trigger: 'start', text: "Michał, zagadaj go. Bartek, schowaj butelki. Ja... ja posprzątam co zdążę.", sender: "Szymon" },
            // Stalling Paweł
            { trigger: 'stall_pawel', text: "Paweł puka. Biała rękawiczka już na dłoni. 'Dzień dobry. Gotowi na inspekcję?'", sender: "System" },
            { trigger: 'stall_pawel', text: "Panie Pawle! Kawy? Herbaty? Oprowadzę pana po naszych... ulepszeniach.", sender: "Michał" },
            // Kitchen inspection
            { trigger: 'inspection_kitchen', text: "Paweł przesuwa palcem po blacie. Patrzy na palec. Patrzy na Ciebie. Milczy.", sender: "System" },
            { trigger: 'inspection_kitchen', text: "'Kto tu gotował? Chyba ktoś kto nigdy nie słyszał o zmywaniu.' — Paweł notuje w zeszycie.", sender: "System" },
            // Bathroom inspection
            { trigger: 'inspection_bathroom', text: "'Lustro...' — Paweł mruży oczy. Oddycha na nie. Patrzy na smugi. 'Hmm.'", sender: "System" },
            { trigger: 'inspection_bathroom', text: "Paweł zagląda za toaletę. Cisza. Zapisuje coś. Dużo zapisuje.", sender: "System" },
            // White glove test
            { trigger: 'inspection', text: "Biała rękawiczka unosi się powoli. Paweł przejeżdża nią po framudze drzwi. Chwila prawdy.", sender: "System" },
            { trigger: 'inspection', text: "'Wiecie ile biorę za takie mieszkanie w centrum? 2500 to jeszcze mało.'", sender: "System" },
            // Ending
            { trigger: 'final', text: "Paweł kiwa głową. 'Zostaje 2300. Ale następnym razem — biała rękawiczka nie będzie taka miła.'", sender: "System" },
            { trigger: 'final', text: "Szymon wraca z bankomatu. 'Mam kasę! ...czemu Paweł wygląda jakby zjadł cytrynę?'", sender: "Szymon" },
            { trigger: 'final', text: "14 000 złotych w kopercie. 40 minut w bankomacie. Kontrakt na 10:00, a ty wstałeś o 14:00. Gratulacje, Szymon.", sender: "Michał" }
        ]
    },
    {
        id: 6.0,
        act: 6,
        room: 'szymonRoom',
        title: "SEKRET: Pokój Szymona",
        description: "Misja medytacyjna. Całkowity spokój.",
        tasks: [
            { id: 'cleanup_memory', label: 'Oczyść przeszłość', icon: 'Sun', xp: 500, miniGame: 'sweep' }
        ],
        dialogs: [
            { trigger: 'start', text: "Jego pokój. Jego bałagan. Jego wspomnienia.", sender: "System" },
            { trigger: 'start', text: "Koszulka z koncertu, bilet na pociąg do Białegostoku, paragony z biedronki...", sender: "System" },
            { trigger: 'cleanup_memory', text: "Każdy przedmiot to historia. Każdy śmieć to wspomnienie.", sender: "Szymon" },
            { trigger: 'final', text: "Pokój czysty. Pierwszy raz od... nie pamiętam kiedy.", sender: "Szymon" },
            { trigger: 'final', text: "Michał zagląda. Nie mówi nic. Kiwa głową. To wystarczy.", sender: "System" },
        ]
    }
]

export const ACHIEVEMENTS = [
    { id: 'first_bag', title: 'Worek-Kun', description: 'Założono pierwszy worek.', icon: 'PlusCircle' },
    { id: 'life_discoverer', title: 'Odkrywca Nowych Form Życia', description: 'Znaleziono obrzydliwy pojemnik w lodówce.', icon: 'Search' },
    { id: 'grandmother_wisdom', title: 'Babcina Mądrość', description: 'Znaleziono ukryty ocet.', icon: 'Sparkles', hidden: true },
    { id: 'xddd_master', title: 'Okej Xddd', description: 'Odpowiedz XD na wszystko.', icon: 'Smartphone', hidden: true },
    { id: 'color_of_love', title: 'Kolor Miłości', description: 'Ufarbuj białe pranie na różowo.', icon: 'Zap' },
    { id: 'latarnik_reborn', title: 'Latarnik Reborn', description: 'Ukończono grę na 100%.', icon: 'Crown' },
    // PLAGA Achievements
    { id: 'patient_zero', title: 'Pacjent Zero', description: 'Znajdź źródło plagi w lodówce.', icon: 'Search' },
    { id: 'fridge_phoenix', title: 'Lodówka Feniks', description: 'Przywróć lodówkę do używalności.', icon: 'Refrigerator' },
    { id: 'exterminator', title: 'Exterminator', description: 'Pokonaj fale muszek.', icon: 'Zap' },
    { id: 'dezynfektor', title: 'Dezynfektor', description: 'Oczyść mieszkanie po pladze.', icon: 'Shield' },
    { id: 'penance', title: 'Pokuta', description: 'Przeproś i napraw sytuację.', icon: 'Check' },
    { id: 'kosztowna_lekcja', title: 'Kosztowna Lekcja', description: 'Zapłać 350 zł za dezynsekcję.', icon: 'AlertCircle', hidden: true },
    // Hidden Easter Egg Achievements
    { id: 'click_addict', title: 'Kliker Kompulsywny', description: 'Kliknij 100 razy w nieaktywne obiekty.', icon: 'Target', hidden: true },
    { id: 'speed_demon', title: 'Speed Demon', description: 'Ukończ misję w mniej niż 30 sekund.', icon: 'Zap', hidden: true },
    { id: 'weed_master', title: 'Mistrz Przerw', description: 'Zapal 20 razy.', icon: 'Wind', hidden: true },
    { id: 'full_combo', title: 'Full Combo', description: 'Zrób combo 15+ w jednej misji.', icon: 'Sun', hidden: true },
    { id: 'clean_freak', title: 'Czyścioch Ekstremalny', description: 'Ukończ 3 misje z rzędu na 3 gwiazdki.', icon: 'Sparkles', hidden: true },
]
