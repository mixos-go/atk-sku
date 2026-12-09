# Agen cetak label (Windows). Menerima file TSPL dari aplikasi di browser, lalu menulisnya RAW ke printer.
# Hanya mendengarkan di komputer ini (127.0.0.1). Jalankan lewat agen-cetak.bat, biarkan jendelanya terbuka.
param([int]$Port = 9101)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class RawPrinter {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Ansi)]
  public class DOCINFOA {
    [MarshalAs(UnmanagedType.LPStr)] public string pDocName;
    [MarshalAs(UnmanagedType.LPStr)] public string pOutputFile;
    [MarshalAs(UnmanagedType.LPStr)] public string pDataType;
  }
  [DllImport("winspool.Drv", EntryPoint = "OpenPrinterA", SetLastError = true, CharSet = CharSet.Ansi, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool OpenPrinter(string szPrinter, out IntPtr hPrinter, IntPtr pd);
  [DllImport("winspool.Drv", EntryPoint = "ClosePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool ClosePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint = "StartDocPrinterA", SetLastError = true, CharSet = CharSet.Ansi, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool StartDocPrinter(IntPtr hPrinter, Int32 level, [In, MarshalAs(UnmanagedType.LPStruct)] DOCINFOA di);
  [DllImport("winspool.Drv", EntryPoint = "EndDocPrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool EndDocPrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint = "StartPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool StartPagePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint = "EndPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool EndPagePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint = "WritePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
  static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, Int32 dwCount, out Int32 dwWritten);

  // Mengembalikan null bila berhasil, selain itu pesan kesalahan.
  public static string Send(string printer, byte[] data) {
    IntPtr h;
    if (!OpenPrinter(printer, out h, IntPtr.Zero)) return "Printer tidak bisa dibuka (kode " + Marshal.GetLastWin32Error() + ")";
    string err = null;
    DOCINFOA di = new DOCINFOA(); di.pDocName = "Label QR"; di.pDataType = "RAW";
    if (StartDocPrinter(h, 1, di)) {
      if (StartPagePrinter(h)) {
        IntPtr p = Marshal.AllocCoTaskMem(data.Length);
        Marshal.Copy(data, 0, p, data.Length);
        int w = 0;
        if (!WritePrinter(h, p, data.Length, out w) || w != data.Length) err = "Gagal menulis ke printer (kode " + Marshal.GetLastWin32Error() + ")";
        Marshal.FreeCoTaskMem(p);
        EndPagePrinter(h);
      } else err = "StartPage gagal (kode " + Marshal.GetLastWin32Error() + ")";
      EndDocPrinter(h);
    } else err = "StartDoc gagal (kode " + Marshal.GetLastWin32Error() + ")";
    ClosePrinter(h);
    return err;
  }
}
'@

function Out-Json($res, [int]$code, $obj) {
  $b = [Text.Encoding]::UTF8.GetBytes((ConvertTo-Json -InputObject $obj -Compress))
  $res.StatusCode = $code
  $res.ContentType = 'application/json; charset=utf-8'
  $res.ContentLength64 = $b.Length
  $res.OutputStream.Write($b, 0, $b.Length)
  $res.OutputStream.Close()
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() } catch {
  Write-Host "Gagal membuka port $Port. Mungkin agen sudah berjalan di jendela lain, atau port dipakai program lain." -ForegroundColor Red
  Write-Host $_.Exception.Message
  exit 1
}
Write-Host "Agen cetak label aktif di http://127.0.0.1:$Port  (tutup jendela ini untuk berhenti)" -ForegroundColor Green
Write-Host ("Printer terpasang: " + (([System.Drawing.Printing.PrinterSettings]::InstalledPrinters) -join ', '))

while ($listener.IsListening) {
  $async = $listener.BeginGetContext($null, $null)
  while (-not $async.AsyncWaitHandle.WaitOne(500)) { }
  $ctx = $listener.EndGetContext($async)
  $req = $ctx.Request; $res = $ctx.Response
  try {
    $res.Headers.Add('Access-Control-Allow-Origin', '*')
    $res.Headers.Add('Access-Control-Allow-Private-Network', 'true')
    $res.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    $res.Headers.Add('Access-Control-Allow-Headers', '*')
    $origin = $req.Headers['Origin']
    $okOrigin = (-not $origin) -or ($origin -eq 'null') -or ($origin -match '^https?://(localhost|127\.0\.0\.1)(:\d+)?$')
    $names = @([System.Drawing.Printing.PrinterSettings]::InstalledPrinters | ForEach-Object { [string]$_ })
    if ($req.HttpMethod -eq 'OPTIONS') { $res.StatusCode = 204; $res.OutputStream.Close() }
    elseif (-not $okOrigin) { Out-Json $res 403 @{ ok = $false; msg = 'Asal permintaan ditolak' } }
    elseif ($req.Url.AbsolutePath -eq '/ping') { Out-Json $res 200 @{ ok = $true; printers = $names } }
    elseif ($req.Url.AbsolutePath -eq '/print' -and $req.HttpMethod -eq 'POST') {
      $printer = $req.QueryString['printer']
      if ($names -notcontains $printer) { Out-Json $res 404 @{ ok = $false; msg = "Printer '$printer' tidak ditemukan di Windows" } }
      elseif ($req.ContentLength64 -gt 20MB) { Out-Json $res 413 @{ ok = $false; msg = 'Data terlalu besar' } }
      else {
        $ms = New-Object System.IO.MemoryStream
        $req.InputStream.CopyTo($ms)
        $err = [RawPrinter]::Send($printer, $ms.ToArray())
        if ($err) { Write-Host ("{0} GAGAL: {1}" -f (Get-Date -Format HH:mm:ss), $err) -ForegroundColor Red; Out-Json $res 500 @{ ok = $false; msg = $err } }
        else { Write-Host ("{0} Terkirim ke {1} ({2} KB)" -f (Get-Date -Format HH:mm:ss), $printer, [math]::Round($ms.Length / 1KB, 1)); Out-Json $res 200 @{ ok = $true; msg = 'Terkirim' } }
      }
    }
    else { Out-Json $res 404 @{ ok = $false; msg = 'Tidak dikenal' } }
  } catch {
    Write-Host ("Kesalahan: " + $_.Exception.Message) -ForegroundColor Red
    try { $res.Abort() } catch { }
  }
}
