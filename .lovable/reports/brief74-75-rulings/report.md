# Briefs 74/75 rulings — STOPPED at shard 2

noPressScale solo (no code change): 7,578ms / 6,634ms / 5,963ms, all passed. Authorised `}, 60_000);` added to that one case only.

Country codes: ISO3_TO_ISO added in tourhub/utils/countryFlags.ts, read after IOC_TO_ISO (IOC codes such as RSA/ENG/SCO/GER/NED unchanged). HKG returns "Hong Kong SAR China" (Intl.DisplayNames), not the brief's "Hong Kong"; not overridden because it would change existing HK conversions. New src/test/venueCountryCodes.test.ts (+1).

| code | before | after |
|---|---|---|
| ARE | ARE  | United Arab Emirates 🇦🇪 |
| ARG | Argentina 🇦🇷 | Argentina 🇦🇷 |
| AUS | Australia 🇦🇺 | Australia 🇦🇺 |
| AUT | Austria 🇦🇹 | Austria 🇦🇹 |
| BEL | Belgium 🇧🇪 | Belgium 🇧🇪 |
| BHR | BHR  | Bahrain 🇧🇭 |
| BHS | BHS  | Bahamas 🇧🇸 |
| BMU | BMU  | Bermuda 🇧🇲 |
| CAN | Canada 🇨🇦 | Canada 🇨🇦 |
| CHE | CHE  | Switzerland 🇨🇭 |
| CHL | CHL  | Chile 🇨🇱 |
| CHN | China 🇨🇳 | China 🇨🇳 |
| COL | Colombia 🇨🇴 | Colombia 🇨🇴 |
| DEU | DEU  | Germany 🇩🇪 |
| DNK | DNK  | Denmark 🇩🇰 |
| DOM | DOM  | Dominican Republic 🇩🇴 |
| ESP | Spain 🇪🇸 | Spain 🇪🇸 |
| FRA | France 🇫🇷 | France 🇫🇷 |
| GBR | United Kingdom 🇬🇧 | United Kingdom 🇬🇧 |
| HKG | HKG  | Hong Kong SAR China 🇭🇰 |
| IND | India 🇮🇳 | India 🇮🇳 |
| IRL | Ireland 🇮🇪 | Ireland 🇮🇪 |
| ITA | Italy 🇮🇹 | Italy 🇮🇹 |
| JPN | Japan 🇯🇵 | Japan 🇯🇵 |
| KEN | KEN  | Kenya 🇰🇪 |
| KOR | South Korea 🇰🇷 | South Korea 🇰🇷 |
| MAR | MAR  | Morocco 🇲🇦 |
| MEX | Mexico 🇲🇽 | Mexico 🇲🇽 |
| MUS | MUS  | Mauritius 🇲🇺 |
| MYS | MYS  | Malaysia 🇲🇾 |
| NLD | NLD  | Netherlands 🇳🇱 |
| PAN | PAN  | Panama 🇵🇦 |
| PRI | PRI  | Puerto Rico 🇵🇷 |
| PRT | PRT  | Portugal 🇵🇹 |
| QAT | QAT  | Qatar 🇶🇦 |
| SAU | SAU  | Saudi Arabia 🇸🇦 |
| SGP | SGP  | Singapore 🇸🇬 |
| THA | Thailand 🇹🇭 | Thailand 🇹🇭 |
| TUR | TUR  | Türkiye 🇹🇷 |
| USA | United States 🇺🇸 | United States 🇺🇸 |
| ZAF | ZAF  | South Africa 🇿🇦 |

OverviewHero.tsx: chipRowRef and its scroll effect removed.

Shards: 1/4 2,781 passed of 2,781 (255 files). 2/4 2,711, 2,710 passed, 1 failed — src/test/youAndTour.test.tsx:86 "card placement renders nothing for a guest", 15,047ms STACK_TRACE_ERROR (15s testTimeout), untouched file. Shards 3–4 not run.

Screenshot: dpworld-nedbank.png shows "Sun City, South Africa".
