// questDefinitions.js — data for every quest.

export const QUEST_DEFINITIONS = [
    {
        birdName: 'Lucas',
        instructionPanel: {
            title: 'Mål lyset Lucas helst vil sove i.',
            body:  'Klikk på Lucas for å få hint.',
        },
        introDialogueLines: [
            'Hei! Mitt navn er Lucas og jeg bor i byen!',
            'Jeg skal legge meg. Hvilket lys vil jeg helst sove i?',
        ],
        targetColorName:          'Grønn',
        flyInAnimationKey:        'lucasFlyIn',
        idleAnimationKey:         'lucasTired',
        successAnimationKey:      'lucasSleep',
        menuIconPath:             '/static/animation/Lucas/1.webp',
        successDialogueLines: [
            'Åh, grønnt lys! Det var bedre.',
            'Tusen takk!',
        ],
        informationPanelContent: {
            title: 'Bra jobbet!',
            body:
                '<p>Grønt var riktig svar! Nå kan endelig ' +
                'Lucas sove!</p>' +
                '<p>En studie fra Nederland undersøkte hvordan 35 ' +
                'kjøttmeiser reagerte på forskjellige typer lys om natten. ' +
                'Fuglene fikk velge mellom to fuglekasser å sove i. I ett ' +
                'forsøk kunne de velge mellom svakt hvitt lys og svakt ' +
                'grønt LED-lys. Da valgte omtrent 57 % av fuglene det ' +
                'grønne lyset. Da fuglene fikk velge mellom mørke og ' +
                'grønt lys, valgte hele 74 % å sove i fuglekassen med ' +
                'grønt lys.</p>' +
                '<p>Studien viste også at fugler som bodde i byer, fikk ' +
                'færre negative helseeffekter av det svake lyset enn ' +
                'fugler som bodde i områder med mindre lysforurensning. ' +
                'Lysforurensning kommer av kunstig lys som lyser på ' +
                'natten, når det egentlig skal være mørkt, for eksempel ' +
                'fra gatelys.</p>',
        },
        postSuccessQuiz: {
            intro:
                'Nå har du mulighet til å doble poengsummen din! ' +
                'Dersom du svarer riktig på flervalgsspørsmålet vil du ' +
                'få 2x poengboost!',
            question:
                'Hvor mange prosent av fuglene i forsøket valgte å sove ' +
                'i fuglekasse lyst opp av grønt LED-lys framfor ingen lys?',
            options: ['57%', '67%', '74%', '81%'],
            correctIndex: 2,
        },
        hintTemplates: {
            default: {
                tier1: 'Nei, jeg vil egentlig ikke sove i {color} lys.',
                tier2: {
                    longer:
                        '{Color} lys er ikke det jeg vil sove i. ' +
                        'Prøv en farge med lengre bølgelengde.',
                    shorter:
                        '{Color} lys er ikke det jeg vil sove i. ' +
                        'Prøv en farge med kortere bølgelengde.',
                },
                tier3:
                    'Gress, agurk, Shrek, brokkoli, kaktus, Grinchen …. ' +
                    'Trenger du virkelig flere hint?',
                tier4: 'Det er grønt lys jeg vil sove i.',
            },
        },
    },

    {
        birdName: 'Emma',
        instructionPanel: {
            title: 'Fuglen vil legge egg.',
            body:   'Juster våren og lyset for å hjelpe.\n' +
                    'Klikk på Emma for å få hint.',
        },
        introDialogueLines: [
            'Hei! Jeg er klar til å legge egg!',
            'Men våren må ha riktig temperatur, og lyset må stemme.',
            'Kan du hjelpe meg?',
        ],
        targetColorName:           'Hvit',
        flyInAnimationKey:         'emmaFlyIn',
        spawnAnimationKey:         'emmaRoost',
        idleAnimationKey:          'emmaFrustrated',
        successAnimationKey:       'emmaLayingEgg',
        menuIconPath:              '/static/animation/Emma/1.webp',
        requiredSpringTemperature: 'cold',
        successDialogueLines: [
            'Perfekt! Nå kan jeg legge egg.',
            'Tusen takk!',
        ],
        informationPanelContent: {
            title: 'Godt jobbet!',
            body:
                '<p>En studie fra Nederland undersøkte kjøttmeiser ' +
                'over en periode på seks år. Forskerne fant ut at ' +
                'kjøttmeiser som ble utsatt for hvitt LED-lys om natten, ' +
                'la egg omtrent 2,1 dager tidligere enn kjøttmeiser som ' +
                'sov i mørket. Fugler som fikk grønt lys, la egg 1,9 ' +
                'dager tidligere, mens fugler som fikk rødt lys, la egg ' +
                '1,4 dager tidligere.</p>' +
                '<p>Forskerne fant også ut at lysbehandlingen hadde en ' +
                'sammenheng med temperaturen om våren. Når våren var varm ' +
                'og kom tidlig, ble forskjellen i tidspunktet for ' +
                'egglegging mindre mellom de forskjellige ' +
                'lysbehandlingene.</p>' +
                '<p>Det er viktig at kjøttmeisene legger egg til riktig ' +
                'tid. Når eggene klekkes, må fugleungene få nok mat til ' +
                'å vokse og utvikle seg. Derfor må eggene være klekket ' +
                'når larvetoppen kommer, som er perioden om våren da det ' +
                'finnes flest insektlarver.</p>',
        },
        postSuccessQuiz: {
            intro:
                'Nå har du mulighet til å doble poengsummen din! ' +
                'Dersom du svarer riktig på flervalgsspørsmålet vil du ' +
                'få 2x poengboost!',
            question:
                'Hvorfor er det viktig at kjøttmeisen legger egg til ' +
                'riktig tid?',
            options: [
                'Det betyr at det ikke er lysforurensing.',
                'For at fugleungene skal få nok mat.',
                'For at fugleungene skal klekkes før våren begynner.',
                'For at våren skal ha riktig temperatur.',
            ],
            correctIndex: 1,
        },
        hintTemplates: {
            rightTemperatureWrongLight: {
                tier1:
                    '{Color} lys får meg ikke til å legge egg noe tidligere.',
                tier2:
                    'Denne temperaturen kan jeg like.',
                tier3:
                    'Lyset du skal fram til har ikke bare én bølgelengde.',
                tier4:
                    'Temperaturen er riktig. Lyset du skal måle har samme ' +
                    'farge som snøen, skyene, vaniljeis, melk, sukker…',
            },
            wrongTemperatureWrongLight: {
                tier1:
                    '{Color} lys får meg ikke til å legge egg noe tidligere.',
                tier2:
                    'Jeg liker det litt kaldere.',
                tier3:
                    'Lyset du skal fram til har ikke bare én bølgelengde.',
                tier4:
                    'Våren skal være kald. Lyset du skal måle har samme ' +
                    'farge som Olaf, skyene, vaniljeis, melk, sukker..',
            },
            wrongTemperatureRightLight: {
                tier1:
                    'Det er litt varmt her.',
                tier2:
                    'Dette lyset liker jeg, men det er litt varmt her.',
                tier3:
                    'Det er alt for varmt! Gjør våren kaldere!',
            },
        },
    },

    {
        birdName: 'Emil',
        instructionPanel: {
            title: 'Hvilket lysforhold får Emil til å være mest rolig på natten?',
            body:  'Klikk på Emil for å få hint.',
        },
        introDialogueLines: [
            'Hei! Jeg er Emil!',
            'Jeg håper å få en rolig natt!',
        ],
        targetColorName:          'Mørkt',
        flyInAnimationKey:        'emilFlyIn',
        idleAnimationKey:         'emilRestless',
        successAnimationKey:      'emilHappy',
        menuIconPath:             '/static/animation/Emil/1.webp',
        successDialogueLines: [
            'Så mørkt! Nå får jeg roe meg.',
            'Tusen takk!',
        ],
        informationPanelContent: {
            title: 'Bra jobbet! Forsvar mørket!',
            body:
                '<p>En studie fra 2017 undersøkte hvordan kunstig lys om ' +
                'natten påvirket søvnen til frittlevende kjøttmeiser. ' +
                'Forskerne sammenlignet kjøttmeiser som overnattet med ' +
                'rundt 25 meters avstand fra lamper, med en kontrollgruppe ' +
                'som ikke hadde lys i nærheten. Fuglene i kontrollgruppen ' +
                'beveget seg omtrent 30 ganger per natt.</p>' +
                '<p>Kjøttmeisene som overnattet nær rødt eller grønt lys, ' +
                'beveget seg omtrent like mye som kontrollgruppen, men når ' +
                'fuglene overnattet nærmere enn 25 meter fra en lampe økte ' +
                'antallet bevegelser. Den tydeligste effekten ble observert ' +
                'hos fugler som overnattet nær hvitt lys. Disse beveget seg ' +
                'omtrent 60 ganger per natt, som er dobbelt så ofte som ' +
                'fuglene i kontrollgruppen.</p>' +
                '<p>Studien viste også tegn på søvngjeld hos fuglene som ' +
                'ble utsatt for lysforurensning. Søvngjeld oppstår når man ' +
                'over tid får mindre søvn enn kroppen trenger. Fuglene som ' +
                'overnattet nær hvitt lys, hadde også høyere sannsynlighet ' +
                'for å være smittet med fuglemalaria.</p>' +
                '<p>Denne studien var den første studien som viste at ' +
                'lysforurensning har negative effekter på helsen til ' +
                'frittlevende ville dyr.</p>',
        },
        postSuccessQuiz: {
            intro:
                'Nå har du mulighet til å doble poengsummen din! ' +
                'Dersom du svarer riktig på flervalgsspørsmålet vil du ' +
                'få 2x poengboost!',
            question:
                'Hva viste studien om sammenhengen mellom kunstig lys om ' +
                'natten og kjøttmeisenes helse?',
            options: [
                'Kjøttmeiser som overnattet nær all type lys, beveget seg ' +
                'dobbelt så mye som fugler uten lys i nærheten.',
                'Kjøttmeiser som overnattet nær hvitt lys, hadde ' +
                'sannsynlighet for å være smittet med fuglemalaria.',
                'Kjøttmeiser som overnattet nær hvitt lys, beveget seg ' +
                'like mye som kontrollgruppen dersom lyset hadde avstand ' +
                'på 25 meter.',
                'Kjøttmeiser som overnattet nær all type lys, fikk ' +
                'søvngjeld og ble smittet med fuglemalaria.',
            ],
            correctIndex: 1,
        },
        hintTemplates: {
            default: {
                tier1: 'Jeg blir rastløs av {color} lys',
                tier2:
                    'Jeg synes {color} lys er litt sterkt. ' +
                    'Det gjør meg urolig..',
                tier3: 'Om natten skal det være …!',
                tier4:
                    'Skru av lyset da! Husk å måle i minst 5 sek for at ' +
                    'målingen skal registreres som riktig.',
            },
        },
    },
];