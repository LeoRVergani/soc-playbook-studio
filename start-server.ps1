param(
    [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$prefix = "http://localhost:$Port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

function Get-ContentType([string]$Path) {
    switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        '.html'        { 'text/html; charset=utf-8' }
        '.css'         { 'text/css; charset=utf-8' }
        '.js'          { 'text/javascript; charset=utf-8' }
        '.mjs'         { 'text/javascript; charset=utf-8' }
        '.json'        { 'application/json; charset=utf-8' }
        '.webmanifest' { 'application/manifest+json; charset=utf-8' }
        '.svg'         { 'image/svg+xml' }
        '.png'         { 'image/png' }
        '.jpg'         { 'image/jpeg' }
        '.jpeg'        { 'image/jpeg' }
        '.gif'         { 'image/gif' }
        '.ico'         { 'image/x-icon' }
        '.md'          { 'text/markdown; charset=utf-8' }
        '.csv'         { 'text/csv; charset=utf-8' }
        default        { 'application/octet-stream' }
    }
}

try {
    $listener.Start()
} catch {
    Write-Host "Nao foi possivel iniciar o servidor na porta $Port." -ForegroundColor Red
    Write-Host "Talvez a porta esteja em uso. Tente: .\start-server.ps1 -Port 8081" -ForegroundColor Yellow
    throw
}

Write-Host "SOC Playbook Studio iniciado em $prefix" -ForegroundColor Green
Write-Host "Mantenha esta janela aberta. Pressione Ctrl+C para encerrar." -ForegroundColor Cyan
Start-Process $prefix

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $requestPath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
        if ([string]::IsNullOrWhiteSpace($requestPath)) {
            $requestPath = 'index.html'
        }

        $requestPath = $requestPath.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
        $candidate = [System.IO.Path]::GetFullPath((Join-Path $root $requestPath))

        if (-not $candidate.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
            $context.Response.StatusCode = 403
            $body = [Text.Encoding]::UTF8.GetBytes('403 - Acesso negado')
        } else {
            if (Test-Path -LiteralPath $candidate -PathType Container) {
                $candidate = Join-Path $candidate 'index.html'
            }

            if (Test-Path -LiteralPath $candidate -PathType Leaf) {
                $body = [System.IO.File]::ReadAllBytes($candidate)
                $context.Response.StatusCode = 200
                $context.Response.ContentType = Get-ContentType $candidate
                $context.Response.Headers['Cache-Control'] = 'no-cache'
            } else {
                $context.Response.StatusCode = 404
                $context.Response.ContentType = 'text/plain; charset=utf-8'
                $body = [Text.Encoding]::UTF8.GetBytes('404 - Arquivo nao encontrado')
            }
        }

        $context.Response.ContentLength64 = $body.Length
        $context.Response.OutputStream.Write($body, 0, $body.Length)
        $context.Response.OutputStream.Close()
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
