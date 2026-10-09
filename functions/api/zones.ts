/**
 * Cloudflare Pages Function pour /api/zones
 */

export async function onRequestGet(): Promise<Response> {
  const zones = [
    {
      id: 'nino34',
      name: 'Niño 3.4 (Pacifique Équatorial)',
      lat: [-5, 5],
      lon: [190, 240],
      displayLat: '5°S – 5°N',
      displayLon: '170°W – 120°W'
    },
    {
      id: 'global',
      name: 'Océan Global (60°S – 60°N)',
      lat: [-60, 60],
      lon: [0.125, 359.875],
      displayLat: '60°S – 60°N',
      displayLon: '0° – 360°'
    },
    {
      id: 'northAtlantic',
      name: 'Atlantique Nord',
      lat: [0, 60],
      lon: [280, 360],
      displayLat: '0° – 60°N',
      displayLon: '80°W – 0°'
    },
    {
      id: 'tropicalPacific',
      name: 'Pacifique Tropical',
      lat: [-20, 20],
      lon: [180, 280],
      displayLat: '20°S – 20°N',
      displayLon: '180° – 80°W'
    },
    {
      id: 'northPacific',
      name: 'Pacifique Nord',
      lat: [0, 60],
      lon: [180, 260],
      displayLat: '0° – 60°N',
      displayLon: '180° – 100°W'
    }
  ];

  return new Response(JSON.stringify({ success: true, zones }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400'
    }
  });
}
