import fs from 'fs';

const filePath = './src/data/districts.ts';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/socialClass:\s*'([^']+)',[\s\S]*?prices:\s*{\s*avgMonthlyRent:\s*(\d+),\s*rentPerM2:\s*([\d.]+),\s*avgM2:\s*(\d+)\s*}/g, (match, socialClass, avgMonthlyRent, rentPerM2, avgM2) => {
    const avg = parseInt(avgMonthlyRent, 10);
    let min, max;
    
    if (socialClass === 'alta') {
        min = Math.round(avg * 0.9 / 50) * 50;
        max = Math.round(avg * 1.8 / 50) * 50;
    } else if (socialClass === 'media-alta') {
        min = Math.round(avg * 0.85 / 50) * 50;
        max = Math.round(avg * 1.5 / 50) * 50;
    } else {
        min = Math.round(avg * 0.8 / 50) * 50;
        max = Math.round(avg * 1.3 / 50) * 50;
    }

    return match.replace(
        `avgMonthlyRent: ${avgMonthlyRent}, rentPerM2: ${rentPerM2}, avgM2: ${avgM2} }`,
        `avgMonthlyRent: ${avgMonthlyRent}, rentRangeMin: ${min}, rentRangeMax: ${max}, rentPerM2: ${rentPerM2}, avgM2: ${avgM2} }`
    );
});

fs.writeFileSync(filePath, content);
console.log('Updated districts.ts');
