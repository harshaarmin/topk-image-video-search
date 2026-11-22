// download-assets.js
import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const categories = {
  footwear: [
    { id: 'SNK-0412', name: 'Nike Dunk Low Retro University Red', photoId: 'photo-1542291026-7eec264c27ff', color: 'red', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Lefteris kallergis' },
    { id: 'SNK-0087', name: 'Air Jordan 1 Low Gym Red', photoId: 'photo-1600185365926-3a2ce3cdb9eb', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Paul Volkmer' },
    { id: 'SNK-0733', name: 'Nike Air High Top Red Suede', photoId: 'photo-1584735935682-2f2b69dff9d2', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '2000 x 1500', author: 'Malvestida' },
    { id: 'SNK-0215', name: 'Athletic Runner Crimson Edition', photoId: 'photo-1595950653106-6c9ebd614d3a', color: 'red', bg: 'white', style: ['studio', 'profile'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'REVOLT' },
    { id: 'SNK-0598', name: 'Retro High Chicago Court', photoId: 'photo-1552346154-21d32810aba3', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Maksim Larin' },
    { id: 'SNK-0149', name: 'Classic Scarlet Low Profile', photoId: 'photo-1607522370275-f14206abe5d3', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Ryan Plomp' },
    { id: 'SNK-0821', name: 'Bred Track Velocity Red Black', photoId: 'photo-1515955656352-a1fa3ffcd111', color: 'red', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '2000 x 1500', author: 'USAMA AKRAM' },
    { id: 'SNK-0360', name: 'Air Max Modern Crimson Line', photoId: 'photo-1608231387042-66d1773070a5', color: 'red', bg: 'neutral', style: ['studio', 'minimal'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Tayler Ashley' },
    { id: 'SNK-0904', name: 'Streetwise Low Red White Edge', photoId: 'photo-1575537302964-96cd47c06b1b', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Fachry Zella' },
    { id: 'SNK-0112', name: 'Red Runner Minimalist Canvas', photoId: 'photo-1525966222134-fcfa99b8ae77', color: 'red', bg: 'white', style: ['studio', 'pair'], orientation: 'landscape', hasPeople: false, res: '1920 x 1080', author: 'Hermes Rivera' },
    { id: 'SNK-0234', name: 'Crimson Speed Aero Sprint', photoId: 'photo-1514989940743-460b45d532f9', color: 'red', bg: 'white', style: ['studio', 'isolated'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Giorgio Trovato' },
    { id: 'SNK-0345', name: 'Retro Court Ruby Low', photoId: 'photo-1560769629-975ec94e6a86', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1200', author: 'Sun Lee' },
    { id: 'SNK-0456', name: 'Urban Glide Fire Engine Red', photoId: 'photo-1512374382149-233c42b66137', color: 'red', bg: 'white', style: ['studio', 'profile'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Marius Kristensen' },
    { id: 'SNK-0567', name: 'High Top Carmine Velocity', photoId: 'photo-1606107557195-0e29a4b5b4aa', color: 'red', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '2000 x 1400', author: 'Lefteris kallergis' },
    { id: 'SNK-0678', name: 'Vans Classic Slip-On Red', photoId: 'photo-1525966222134-fcfa99b8ae77', color: 'red', bg: 'white', style: ['studio', 'top view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Hermes Rivera' },
    { id: 'SNK-0789', name: 'Performance Sprint Scarlet Mesh', photoId: 'photo-1582588678413-dbf45f4823e9', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Domino Studio' },
    { id: 'SNK-0890', name: 'Heritage Track Crimson Suede', photoId: 'photo-1617606002779-51d866bdd1d1', color: 'red', bg: 'neutral', style: ['studio', 'close-up'], orientation: 'square', hasPeople: false, res: '1400 x 1400', author: 'Irene K' },
    { id: 'SNK-0991', name: 'Chunky Sole Ruby Sneaker', photoId: 'photo-1562183241-b937e95585b6', color: 'red', bg: 'white', style: ['studio', 'isolated'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Mnz' },
    { id: 'SNK-1002', name: 'Court Classic Red Leather', photoId: 'photo-1597045566677-8cf032ed6634', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Ox Street' },
    { id: 'SNK-1013', name: 'Trail Blazer Brick Red', photoId: 'photo-1587563871167-1ee9c731aefb', color: 'red', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Grailify' },
    { id: 'SNK-1024', name: 'Skate Pro Infrared', photoId: 'photo-1549298916-b41d501d3772', color: 'orange', bg: 'white', style: ['studio', 'profile'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Amanda Jones' },
    { id: 'SNK-1035', name: 'All Star High Canvas Amber', photoId: 'photo-1579338559194-a162d19bf842', color: 'yellow', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Manki Kim' },
    { id: 'SNK-1046', name: 'Minimalist Trainer Forest Green', photoId: 'photo-1608667508764-33cf0726b13a', color: 'green', bg: 'white', style: ['studio', 'minimal'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Usama Akram' },
    { id: 'SNK-1057', name: 'Retro Court Cobalt Blue', photoId: 'photo-1539185441755-769473a23570', color: 'blue', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Arthur Humeau' },
    { id: 'SNK-1068', name: 'Monochrome Runner Triple Black', photoId: 'photo-1491553895911-0055eca6402d', color: 'black', bg: 'white', style: ['studio', 'isolated'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Imani Clovis' },
    { id: 'SNK-1079', name: 'Pure Leather Low White', photoId: 'photo-1560769629-975ec94e6a86', color: 'white', bg: 'neutral', style: ['studio', 'clean'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Sun Lee' },
    { id: 'SNK-1080', name: 'Streetwear Hi-Top Obsidian', photoId: 'photo-1584735935682-2f2b69dff9d2', color: 'black', bg: 'neutral', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Malvestida' },
    { id: 'SNK-1091', name: 'Vintage Court Ochre Suede', photoId: 'photo-1575537302964-96cd47c06b1b', color: 'brown', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Fachry Zella' },
    { id: 'SNK-1102', name: 'Air Zoom Crimson Flash', photoId: 'photo-1542291026-7eec264c27ff', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Lefteris kallergis' },
    { id: 'SNK-1113', name: 'Downtown High Top Red Wine', photoId: 'photo-1552346154-21d32810aba3', color: 'red', bg: 'white', style: ['studio', 'profile'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Maksim Larin' },
    { id: 'SNK-1124', name: 'Sport Pro Speed Scarlet', photoId: 'photo-1600185365926-3a2ce3cdb9eb', color: 'red', bg: 'white', style: ['studio', 'isolated'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Paul Volkmer' },
    { id: 'SNK-1135', name: 'Metro Walk Coral Flame', photoId: 'photo-1595950653106-6c9ebd614d3a', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'REVOLT' },
    { id: 'SNK-1146', name: 'Aero Dash Red Strike', photoId: 'photo-1515955656352-a1fa3ffcd111', color: 'red', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'USAMA AKRAM' },
    { id: 'SNK-1157', name: 'Urban Trail Burgundy', photoId: 'photo-1607522370275-f14206abe5d3', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Ryan Plomp' },
    { id: 'SNK-1168', name: 'Velocity Max Red Line', photoId: 'photo-1608231387042-66d1773070a5', color: 'red', bg: 'white', style: ['studio', 'profile'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Tayler Ashley' },
    { id: 'SNK-1179', name: 'Skate Glide Scarlet Red', photoId: 'photo-1525966222134-fcfa99b8ae77', color: 'red', bg: 'white', style: ['studio', 'pair'], orientation: 'landscape', hasPeople: false, res: '1800 x 1200', author: 'Hermes Rivera' },
    { id: 'SNK-1180', name: 'Marathon Racer Crimson', photoId: 'photo-1582588678413-dbf45f4823e9', color: 'red', bg: 'white', style: ['studio', 'isolated'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Domino Studio' },
    { id: 'SNK-1191', name: 'Heritage Dunk Infrared Low', photoId: 'photo-1560769629-975ec94e6a86', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Sun Lee' },
    { id: 'SNK-1202', name: 'Pro Stride Vermilion Low', photoId: 'photo-1514989940743-460b45d532f9', color: 'red', bg: 'white', style: ['studio', 'profile'], orientation: 'landscape', hasPeople: false, res: '1800 x 1350', author: 'Giorgio Trovato' },
    { id: 'SNK-1213', name: 'Aero Court Fire Edition', photoId: 'photo-1597045566677-8cf032ed6634', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Ox Street' },
    { id: 'SNK-1224', name: 'Challenger Low Scarlet', photoId: 'photo-1587563871167-1ee9c731aefb', color: 'red', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Grailify' },
    { id: 'SNK-1235', name: 'City Runner Chili Pepper Red', photoId: 'photo-1542291026-7eec264c27ff', color: 'red', bg: 'white', style: ['studio', 'side view'], orientation: 'landscape', hasPeople: false, res: '2000 x 1500', author: 'Lefteris kallergis' }
  ],
  apparel: [
    { id: 'APP-0101', name: 'Minimalist Black Bomber Jacket', photoId: 'photo-1551028719-00167b16eac5', color: 'black', bg: 'outdoor', style: ['outdoor', 'lifestyle'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Diana R' },
    { id: 'APP-0102', name: 'Urban Leather Biker Jacket', photoId: 'photo-1520975954732-35dd22299614', color: 'black', bg: 'outdoor', style: ['outdoor', 'editorial'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'NordWood Themes' },
    { id: 'APP-0103', name: 'Classic Wool Overcoat Black', photoId: 'photo-1539571696357-5a69c17a67c6', color: 'black', bg: 'outdoor', style: ['outdoor', 'streetwear'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Alexandru Zdrobău' },
    { id: 'APP-0104', name: 'Technical Windbreaker Stealth', photoId: 'photo-1509551388413-e18d0ac5d495', color: 'black', bg: 'outdoor', style: ['outdoor', 'sportswear'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Erik Mclean' },
    { id: 'APP-0105', name: 'Waterproof Mountain Shell Jacket', photoId: 'photo-1544441893-675973e31985', color: 'black', bg: 'outdoor', style: ['outdoor', 'adventure'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Clément Falize' },
    { id: 'APP-0106', name: 'Tailored Blazer Studio Charcoal', photoId: 'photo-1507679799987-c73779587ccf', color: 'black', bg: 'neutral', style: ['studio', 'formal'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Hunters Race' },
    { id: 'APP-0107', name: 'Organic Cotton Crewneck White', photoId: 'photo-1521572267360-ee0c2909d518', color: 'white', bg: 'white', style: ['studio', 'product'], orientation: 'square', hasPeople: false, res: '1400 x 1400', author: 'Faith Yarn' },
    { id: 'APP-0108', name: 'Heavyweight Hoodie Heather Grey', photoId: 'photo-1556905055-8f358a7a47b2', color: 'neutral', bg: 'white', style: ['studio', 'minimal'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Markus Spiske' },
    { id: 'APP-0109', name: 'Linen Vacation Shirt Olive', photoId: 'photo-1596755094514-f87e34085b2c', color: 'green', bg: 'outdoor', style: ['outdoor', 'casual'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Keagan Henman' },
    { id: 'APP-0110', name: 'Vintage Denim Trucker Indigo', photoId: 'photo-1576995853123-5a10305d93c0', color: 'blue', bg: 'outdoor', style: ['outdoor', 'vintage'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Waldemar Brandt' },
    { id: 'APP-0111', name: 'Minimalist Parka Deep Navy', photoId: 'photo-1548883354-7622d03aca27', color: 'blue', bg: 'outdoor', style: ['outdoor', 'urban'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Tamara Bellis' },
    { id: 'APP-0112', name: 'Puffer Down Jacket Obsidian', photoId: 'photo-1544022613-e87ca75a784a', color: 'black', bg: 'outdoor', style: ['outdoor', 'winter'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Kseniya Petukhova' },
    { id: 'APP-0113', name: 'Cashmere Knit Sweater Camel', photoId: 'photo-1583743814966-8936f5b7be1a', color: 'brown', bg: 'neutral', style: ['studio', 'editorial'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Kari Shea' },
    { id: 'APP-0114', name: 'Merino Wool Turtleneck Black', photoId: 'photo-1618354691373-d851c5c3a990', color: 'black', bg: 'white', style: ['studio', 'minimal'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Devin Avery' },
    { id: 'APP-0115', name: 'Silk Evening Dress Ruby', photoId: 'photo-1515372039744-b8f02a3ae446', color: 'red', bg: 'outdoor', style: ['outdoor', 'editorial'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Tamara Bellis' }
  ],
  accessories: [
    { id: 'ACC-0201', name: 'Artisan Leather Tote Bag Tan', photoId: 'photo-1548036328-c9fa89d128fa', color: 'brown', bg: 'neutral', style: ['studio', 'clean'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Creative Exchange' },
    { id: 'ACC-0202', name: 'Classic Saddle Handbag Cognac', photoId: 'photo-1590874103328-eac38a683ce7', color: 'brown', bg: 'neutral', style: ['studio', 'product'], orientation: 'square', hasPeople: false, res: '1400 x 1400', author: 'Laura Chouette' },
    { id: 'ACC-0203', name: 'Structured Crossbody Bag Caramel', photoId: 'photo-1584917865442-de89df76afd3', color: 'brown', bg: 'neutral', style: ['studio', 'minimal'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Irene K' },
    { id: 'ACC-0204', name: 'Minimalist Automatic Watch Silver', photoId: 'photo-1523275335684-37898b6baf30', color: 'white', bg: 'neutral', style: ['studio', 'close-up'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Rachit Tank' },
    { id: 'ACC-0205', name: 'Aviation Chronograph Matte Black', photoId: 'photo-1524805444758-089113d48a6d', color: 'black', bg: 'neutral', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Gravel' },
    { id: 'ACC-0206', name: 'Acetate Square Sunglasses Tortoise', photoId: 'photo-1511499767150-a48a237f0083', color: 'brown', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Ethan Robertson' },
    { id: 'ACC-0207', name: 'Titanium Wireframe Glasses Gold', photoId: 'photo-1572635196237-14b3f281503f', color: 'yellow', bg: 'white', style: ['studio', 'minimal'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Giorgio Trovato' },
    { id: 'ACC-0208', name: 'Full Grain Leather Cardholder Tan', photoId: 'photo-1627123424574-724758594e93', color: 'brown', bg: 'neutral', style: ['studio', 'close-up'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Two Men' },
    { id: 'ACC-0209', name: 'Weekender Duffle Bag Chocolate', photoId: 'photo-1553062407-98eeb64c6a62', color: 'brown', bg: 'outdoor', style: ['outdoor', 'lifestyle'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Clément Falize' },
    { id: 'ACC-0210', name: 'Minimalist Leather Belt Russet', photoId: 'photo-1624222247344-550fb60583dc', color: 'brown', bg: 'white', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Dan Gold' },
    { id: 'ACC-0211', name: 'Matte Leather Flap Backpack Black', photoId: 'photo-1546938576-6e6a64f317cc', color: 'black', bg: 'neutral', style: ['studio', 'clean'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Manki Kim' },
    { id: 'ACC-0212', name: 'Wireless Over-Ear Studio Headphones', photoId: 'photo-1505740420928-5e560c06d30e', color: 'black', bg: 'neutral', style: ['studio', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Paul Esch-Laurent' }
  ],
  portraits: [
    { id: 'POR-0301', name: 'Editorial Portrait Natural Window Light', photoId: 'photo-1534528741775-53994a69daeb', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting', 'editorial'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Aiony Haust' },
    { id: 'POR-0302', name: 'Soft Daylight Studio Portrait Profile', photoId: 'photo-1507003211169-0a1dd7228f2d', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Joseph Gonzalez' },
    { id: 'POR-0303', name: 'Minimalist Studio Portrait Neutral Tone', photoId: 'photo-1517841905240-472988babdf9', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting', 'minimal'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Valerie Elash' },
    { id: 'POR-0304', name: 'Warm Afternoon Sun Window Portrait', photoId: 'photo-1524504388940-b1c1722653e1', color: 'yellow', bg: 'neutral', style: ['portrait', 'natural lighting', 'warm lighting'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Averie Woodard' },
    { id: 'POR-0305', name: 'High Contrast Editorial Monolith', photoId: 'photo-1500648767791-00dcc994a43e', color: 'black', bg: 'neutral', style: ['portrait', 'studio', 'editorial'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Jurica Koletić' },
    { id: 'POR-0306', name: 'Cinematic Ambient Portrait Amber Glow', photoId: 'photo-1544005313-94ddf0286df2', color: 'orange', bg: 'neutral', style: ['portrait', 'warm lighting'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Jake Nackos' },
    { id: 'POR-0307', name: 'Candid Gallery Look Soft Diffused', photoId: 'photo-1494790108377-be9c29b29330', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Michael Dam' },
    { id: 'POR-0308', name: 'Modern Creative Director Portrait', photoId: 'photo-1492562080023-ab3db95bfbce', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting', 'editorial'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Alexandru Zdrobău' },
    { id: 'POR-0309', name: 'Nordic Window Sill Natural Mood', photoId: 'photo-1519085360753-af0119f7cbe7', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Ali Morshedlou' },
    { id: 'POR-0310', name: 'Editorial Gaze Over Neutral Backdrop', photoId: 'photo-1573496359142-b8d87734a5a2', color: 'neutral', bg: 'neutral', style: ['portrait', 'natural lighting', 'minimal'], orientation: 'portrait', hasPeople: true, res: '1200 x 1600', author: 'Christina @ wocintechchat.com' }
  ],
  architecture: [
    { id: 'ARC-0401', name: 'Aerial Modern Coastal Pavilion', photoId: 'photo-1512917774080-9991f1c4c750', color: 'white', bg: 'outdoor', style: ['architecture', 'aerial', 'modern', 'coastal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'Vu Anh' },
    { id: 'ARC-0402', name: 'Coastal Cliff Villa Geometric Deck', photoId: 'photo-1600585154340-be6161a56a0c', color: 'white', bg: 'outdoor', style: ['architecture', 'modern', 'coastal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'R Architecture' },
    { id: 'ARC-0403', name: 'Curved Concrete Seaside Museum Aerial', photoId: 'photo-1600596542815-ffad4c1539a9', color: 'neutral', bg: 'outdoor', style: ['architecture', 'aerial', 'modern'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'R Architecture' },
    { id: 'ARC-0404', name: 'Nordic Glass House Overlooking Fjord', photoId: 'photo-1513694203232-719a280e022f', color: 'blue', bg: 'outdoor', style: ['architecture', 'modern', 'coastal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'Sveinung Kvalø' },
    { id: 'ARC-0405', name: 'Minimalist White Facade Cantilever', photoId: 'photo-1486406146926-c627a92ad1ab', color: 'white', bg: 'outdoor', style: ['architecture', 'modern', 'minimal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'Sean Pollock' },
    { id: 'ARC-0406', name: 'Aerial View Modern Oceanfront Residence', photoId: 'photo-1600607687939-ce8a6c25118c', color: 'blue', bg: 'outdoor', style: ['architecture', 'aerial', 'modern', 'coastal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'R Architecture' },
    { id: 'ARC-0407', name: 'Brutalist Concrete Pavilion Water Edge', photoId: 'photo-1545324418-cc1a3fa10c00', color: 'neutral', bg: 'outdoor', style: ['architecture', 'modern'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'Danist Soh' },
    { id: 'ARC-0408', name: 'Minimalist Desert Villa Warm Sand', photoId: 'photo-1518780664697-55e3ad937233', color: 'brown', bg: 'outdoor', style: ['architecture', 'modern', 'minimal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'Claudio Schwarz' },
    { id: 'ARC-0409', name: 'Contemporary Island Retreat Aerial Drone', photoId: 'photo-1580587771525-78b9dba3b914', color: 'blue', bg: 'outdoor', style: ['architecture', 'aerial', 'modern', 'coastal'], orientation: 'landscape', hasPeople: false, res: '2000 x 1333', author: 'Avi Waxman' },
    { id: 'ARC-0410', name: 'Geometric White Stairway Minimal Arch', photoId: 'photo-1487958449943-2429e8be8625', color: 'white', bg: 'outdoor', style: ['architecture', 'modern', 'minimal'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Simone Hutsch' }
  ],
  lifestyle: [
    { id: 'LIF-0501', name: 'Morning Espresso on Stone Countertop', photoId: 'photo-1509783236416-c9ad59bae472', color: 'brown', bg: 'neutral', style: ['lifestyle', 'minimal', 'product'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Nathan Dumlao' },
    { id: 'LIF-0502', name: 'Ceramic Tableware Setting Sandstone', photoId: 'photo-1616486338812-3dadae4b4ace', color: 'neutral', bg: 'neutral', style: ['lifestyle', 'studio', 'minimal'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Spacejoy' },
    { id: 'LIF-0503', name: 'Minimalist Workspace Laptop and Notebook', photoId: 'photo-1499750310107-5fef28a66643', color: 'white', bg: 'white', style: ['lifestyle', 'clean'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Andrew Neel' },
    { id: 'LIF-0504', name: 'Monstera Leaf Shadow on Textured Wall', photoId: 'photo-1485955900006-10f4d324d411', color: 'green', bg: 'white', style: ['lifestyle', 'minimal'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Scott Webb' },
    { id: 'LIF-0505', name: 'Organic Skincare Glass Dropper Bottle', photoId: 'photo-1556228720-195a672e8a03', color: 'brown', bg: 'white', style: ['lifestyle', 'studio', 'product'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Curology' },
    { id: 'LIF-0506', name: 'Aroma Diffuser with Warm Ambient Glow', photoId: 'photo-1608571423902-eed4a5ad8108', color: 'orange', bg: 'neutral', style: ['lifestyle', 'warm lighting'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Content Pixie' },
    { id: 'LIF-0507', name: 'Linen Bedding Soft Morning Sunbeam', photoId: 'photo-1586023492125-27b2c045efd7', color: 'neutral', bg: 'neutral', style: ['lifestyle', 'natural lighting'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'Kam-Idris' },
    { id: 'LIF-0508', name: 'Artisan Pour Over Coffee Dripper Ceramic', photoId: 'photo-1514432324607-a09d9b4aefdd', color: 'black', bg: 'neutral', style: ['lifestyle', 'product'], orientation: 'square', hasPeople: false, res: '1400 x 1400', author: 'Demi DeHerrera' },
    { id: 'LIF-0509', name: 'Matte Ceramic Vase with Dried Florals', photoId: 'photo-1578500494198-246f612d3b3d', color: 'neutral', bg: 'neutral', style: ['lifestyle', 'minimal'], orientation: 'portrait', hasPeople: false, res: '1200 x 1600', author: 'Evie S.' },
    { id: 'LIF-0510', name: 'Hardcover Notebook and Brass Pen', photoId: 'photo-1544716278-ca5e3f4abd8c', color: 'yellow', bg: 'white', style: ['lifestyle', 'clean'], orientation: 'landscape', hasPeople: false, res: '1600 x 1200', author: 'JESHOOTS.COM' }
  ]
};

async function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (redirectRes) => {
          redirectRes.pipe(file);
          file.on('finish', () => file.close(resolve));
        }).on('error', reject);
        return;
      }
      response.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

async function main() {
  const publicDir = path.join(__dirname, 'public', 'assets');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const attributionLines = [
    '# TopK Image Library — Asset Sources & Licensing',
    '',
    'All demo assets used in this application are royalty-free photographs curated from Unsplash under the [Unsplash License](https://unsplash.com/license), allowing free commercial and non-commercial use.',
    '',
    '| Asset ID | Category | Title | Photographer | Unsplash Source | Resolution | Format |',
    '|---|---|---|---|---|---|---|'
  ];

  let totalDownloaded = 0;

  for (const [category, items] of Object.entries(categories)) {
    const catDir = path.join(publicDir, category);
    if (!fs.existsSync(catDir)) {
      fs.mkdirSync(catDir, { recursive: true });
    }

    console.log(`Processing category: ${category} (${items.length} items)...`);

    for (const item of items) {
      const fileName = `${item.id}.jpg`;
      const filePath = path.join(catDir, fileName);
      const url = `https://images.unsplash.com/${item.photoId}?w=800&auto=format&fit=crop&q=80`;

      try {
        if (!fs.existsSync(filePath)) {
          await downloadFile(url, filePath);
          console.log(`  Downloaded: ${fileName}`);
        } else {
          console.log(`  Already exists: ${fileName}`);
        }
        totalDownloaded++;
      } catch (err) {
        console.error(`  Failed to download ${fileName}:`, err.message);
      }

      attributionLines.push(
        `| \`${item.id}\` | ${category.charAt(0).toUpperCase() + category.slice(1)} | ${item.name} | ${item.author} | [Photo](https://unsplash.com/photos/${item.photoId}) | ${item.res} | JPG |`
      );
    }
  }

  fs.writeFileSync(path.join(__dirname, 'ASSET_SOURCES.md'), attributionLines.join('\n') + '\n');
  console.log(`Done! Total assets: ${totalDownloaded}. Generated ASSET_SOURCES.md`);
}

main().catch(console.error);
