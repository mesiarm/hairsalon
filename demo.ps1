# Spustí appku na vyskúšanie: dočasná MySQL v Dockeri, ukážkové dáta a admin účet.
# Po ukončení (Ctrl+C) sa databáza zmaže. Vlastné databázy sa nepoužívajú.
param([int]$Port = 18791, [int]$DbPort = 33306)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

# testovacie údaje len pre toto dočasné demo
$email = 'admin@example.test'
$password = 'demo-heslo-123'
$container = 'hairsalon-demo-db'

function Invoke-Step([scriptblock]$Step) {
    & $Step
    if ($LASTEXITCODE -ne 0) { throw "Zlyhal krok: $Step" }
}

docker info *> $null
if ($LASTEXITCODE -ne 0) { throw 'Docker nebeží. Spusti Docker Desktop a skús to znova.' }

if (-not (Test-Path vendor/autoload.php)) { Invoke-Step { composer install } }
if (-not (Test-Path public/build/entrypoints.json)) {
    Invoke-Step { yarn install }
    Invoke-Step { yarn encore dev }
}

$previousUrl = $env:DATABASE_URL
$started = $false
try {
    Invoke-Step { docker run -d --rm --name $container -e MYSQL_ALLOW_EMPTY_PASSWORD=1 -e MYSQL_DATABASE=hairsalon -p "127.0.0.1:${DbPort}:3306" mysql:8.0 | Out-Null }
    $started = $true

    Write-Host 'Čakám na databázu...'
    foreach ($attempt in 1..150) {
        docker exec $container mysql -h127.0.0.1 -uroot -e 'select 1' *> $null
        if ($LASTEXITCODE -eq 0) { break }
        Start-Sleep -Seconds 2
    }

    $env:DATABASE_URL = "mysql://root@127.0.0.1:$DbPort/hairsalon"
    Invoke-Step { php bin/console doctrine:migrations:migrate -n -q }

    $OutputEncoding = [System.Text.UTF8Encoding]::new()
    $seed = @'
INSERT INTO day (name) VALUES ('Pondelok'), ('Utorok'), ('Streda'), ('Štvrtok'), ('Piatok');
INSERT INTO `interval` (from_time, to_time) VALUES ('08:00', '09:00'), ('09:00', '10:00'), ('10:00', '11:00'), ('11:00', '12:00');
INSERT INTO reservation (day_id, time_interval_id, full_name, phone, note) VALUES
  (2, 2, 'Ukážková Zákazníčka', '0900000000', 'farbenie'),
  (3, 3, 'Testovací Zákazník', '0900000001', 'strihanie');
'@
    Invoke-Step { $seed | docker exec -i $container mysql -uroot --default-character-set=utf8mb4 hairsalon }
    Invoke-Step { php bin/console app:create-user $email --password=$password -q }

    Write-Host ''
    Write-Host "Appka:  http://127.0.0.1:$Port"
    Write-Host "Email:  $email"
    Write-Host "Heslo:  $password"
    Write-Host 'Ukončíš cez Ctrl+C.'
    Write-Host ''
    php -d variables_order=EGPCS -S "127.0.0.1:$Port" -t public
}
finally {
    $env:DATABASE_URL = $previousUrl
    if ($started) { docker rm -f -v $container *> $null }
}
