# Nota pubblica — 7 dicembre 2026

## Singapore: caricati i file della sprint congelati a ottobre

Chi verificava le impronte del nostro track record trovava 21 file mancanti, tutti nel weekend di Singapore (9-11
ottobre). Da oggi ci sono. Non sono file nuovi: sono quelli congelati a ottobre, e lo si può controllare.

### Cosa mancava

Nei sei freeze di Singapore dopo le seconde libere e dopo la qualifica mancavano i file della previsione della sprint:

- nei tre freeze `post-fp2` (cartelle `20261009T170333Z`, `20261009T224528Z` e `20261010T060239Z`, ora UTC) cinque
  file ciascuno: griglia, testa a testa, probabilità, riassunto e punti delle squadre della sprint;
- nei tre freeze `post-quali` (`20261010T184246Z`, `20261010T233917Z` e `20261011T055905Z`) due file ciascuno: testa a
  testa e probabilità della sprint.

I file della gara c'erano tutti, e il freeze prima del weekend era completo.

### Perché

I nomi di quei file contenevano un trattino lungo («—»), preso dal nome della sessione sprint, e il caricamento sul
repo pubblico si fermava lì. Il manifest di ogni freeze, con le impronte SHA-256 di tutti i file, compresi quelli della
sprint, è stato pubblicato a ottobre; i file della sprint no. Il caricamento fallito faceva ripetere il freeze: per
questo ci sono tre freeze per stage, tutti nati dentro la loro finestra, prima dell'evento che prevedono. Il difetto è
stato corretto il 12 ottobre.

### Come verificare

I 21 file caricati oggi hanno esattamente le impronte scritte nei `MANIFEST.json` pubblicati a ottobre. Chiunque può
calcolare lo SHA-256 di ogni file e confrontarlo con il suo manifest: se coincidono, il file è quello congelato allora.
Nessun manifest e nessun altro file è stato toccato.

### Cosa vale

Come per ogni gara, tra più freeze dello stesso stage vale il primo. Singapore resta fra le gare escluse dal confronto
col mercato, perché le quote non erano ancora congelate.
