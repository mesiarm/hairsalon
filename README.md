Jednoduchá aplikácia v Symfony a Reacte na rezerváciu v kaderníctve.

Návštevník si rezervuje voľný termín. Prihlásený admin (kaderníčka) vidí pri obsadených termínoch meno, telefón a poznámku zákazníka a rezerváciu potvrdí alebo zamietne.

### Vyskúšanie

Stačí bežiaci Docker, PHP 8.2+, Composer a Yarn. Skript vytvorí dočasnú databázu s ukážkovými dátami a vypíše adresu aj admin účet:

```powershell
./demo.ps1
```

Čo vyskúšať:

1. Klikni na voľný (zelený) termín, vyplň meno a telefón a ulož. Termín zožltne („Rezervované Vami“).
2. Klikni na tlačidlo „Admin“ a zadaj zlé heslo. Zobrazí sa chyba.
3. Prihlás sa admin účtom. Pri obsadených termínoch uvidíš meno a telefón.
4. Ako admin jednu rezerváciu potvrď a druhú zamietni. Zamietnutý termín sa uvoľní.
5. Odhlás sa. Kontakty zmiznú.

### Požiadavky

- PHP 8.2+ (s `pdo_mysql`, `intl`, `mbstring`) a Composer
- MySQL 8
- Node.js 22+ a Yarn

### Návod na inštaláciu

- naklonovať projekt
- spustiť `composer install`
- nastaviť prístupové údaje k databáze v `.env.local`
- spustiť `php bin/console doctrine:database:create --if-not-exists`
- spustiť `php bin/console doctrine:migrations:migrate`
- vytvoriť admina: `php bin/console app:create-user email@example.com` (heslo si príkaz vypýta)
- spustiť `yarn install`
- spustiť `yarn encore dev --watch`

Dni a časové intervaly sa zatiaľ plnia priamo do tabuliek `day` a `interval`.

### Nasadenie

Appka beží na https://kadernictvo.mesiarm.sk. Novú verziu nasadíš z Git Bash príkazom `bash deploy/deploy.sh`.
