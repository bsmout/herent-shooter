const R=[['varnish|CAR_PAINT|CarPaint|PEINTURE_C4_B|PEINTURE_C4_g|^Body|Kuzov|hull|gt_body|Carrosserie|^Paint$','lak'],['glas|vitre|window|shield','glas'],['chrome|chro','chroom'],['rubber|tire|tyre','rubber'],['lamp|light|phare|led|blink','lamp'],['metal|rim|alloy|bling|Disks|mirror_|Bolts','metaal']];
module.exports={
tesla:{voor:[0,1],L:4.69,as:[1.52,-1.36],r:.335,lak:'CAR_PAINT',stof:[...R,['Material.01[12]|Material.00[34]','metaal']],plaat:[.45,.62]},
tucson:{voor:[0,1],L:4.48,as:[1.27,-1.38],r:.35,lak:'varnish',stof:R,plaat:[.42,.55]},
duster:{voor:[0,1],L:4.32,as:[1.33,-1.33],r:.35,lak:'varnish',stof:R,plaat:[.45,.75]},
p3008:{voor:[.6,.8],zoek:1,L:4.45,as:[1.29,-1.37],r:.35,lak:'CarPaint',stof:R,plaat:[.45,.75]},
c4:{voor:[1,0],L:4.26,as:[1.19,-1.42],r:.315,lak:'PEINTURE',stof:R,plaat:[.4,.6]},
a4:{voor:[0,1],L:4.54,as:[1.35,-1.31],r:.315,lak:'hull',spuit:1,cs:.9,stof:R,plaat:[.42,.6]},
logan:{voor:[0,1],L:4.25,as:[1.31,-1.29],r:.31,lak:'Kuzov',spuit:1,cs:.955,stof:R,plaat:[.35,.45]},
punto:{voor:[0,1],L:3.77,as:[1.1,-1.33],r:.29,lak:'gt_body',spuit:1,weg:'shadow|Hemi',stof:R,plaat:[.4,.6]},
sprinter:{voor:[0,1],L:5.9,as:[2.07,-1.03],r:.345,ruit:1.1,vast:1,lak:'Carrosserie$',stof:R,plaat:[.5,.6]},
ducato:{voor:[0,1],L:5.4,ruit:1.2,as:[1.69,-1.58],r:.34,lak:'varnish',stof:R,plaat:[.5,.7]},
ambulance:{voor:[1,0],L:5.7,as:[1.98,-1.5],r:.34,ruit:1.1,vast:1,lak:'^Paint$',weg:'BASE|01_-_Def',stof:R,plaat:[.5,.7]},
scaniaR:{voor:[0,1],L:5.9,as:[1.53,-1.96],r:.5,zw:.6,ruit:1.3,lak:'^Body',hi:12000,lo:2000,stof:R,plaat:[.5,.7]}};
