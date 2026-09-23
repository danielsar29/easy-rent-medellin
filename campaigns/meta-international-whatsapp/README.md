# Easy Rent Meta Ads Draft

Este paquete prepara la campana internacional de leads a WhatsApp. Todo queda en estado `draft`; no sube videos, no cambia presupuestos y no publica nada en Meta.

## Archivos

- `campaign-draft.json`: estructura completa de campana, conjuntos, anuncios, textos, links de WhatsApp y campos de medicion.
- `ads-draft.csv`: tabla lista para revisar antes de crear anuncios manualmente o por API.
- `assets-review.csv`: videos que necesitan correccion manual porque el nombre no identifica idioma o vehiculo con suficiente claridad.

## Resultado actual

- Videos detectados: 21.
- Videos listos para borrador: 17.
- Anuncios generados: 23.
- Distribucion: USA 10, Espana 6, Mexico 6, Italia 1.

## Videos por revisar

- `ingles Family_loading_car_at_airport_202607171859.mp4`: falta vehiculo.
- `Tourist_gets_car_at_airport_202607171859.mp4`: falta idioma y vehiculo.
- `Toyota_Fortuner_arriving_in_style_202607171859.mp4`: falta idioma.
- `Toyota_Fortuner_family_travel_video_202607171859.mp4`: falta idioma.

## Como regenerar

```bash
npm run campaign:meta:draft -- "C:\Users\pc\Downloads\videos con idiomas"
```

Antes de crear campanas reales en Meta hay que confirmar los 4 videos retenidos, verificar permisos de la cuenta publicitaria, WhatsApp Business conectado, pixel/eventos y aprobacion explicita de publicacion.
