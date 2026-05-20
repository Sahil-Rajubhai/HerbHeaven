const fs = require('fs');
const path = require('path');

const inputFilePath = path.join(__dirname, '../public/plant.json');
const outputFilePath = path.join(__dirname, '../public/plant_extract.json');

fs.readFile(inputFilePath, 'utf8', (err, data) => {
    if (err) {
        console.error('Error reading the file:', err);
        return;
    }

    try {
        const plantData = JSON.parse(data);
        const extractedData = plantData.plants.map(plant => ({
            id: plant.plant_id,
            scientific_name: plant.scientific_name,
            part_used: plant.medicinal_uses.part_used
        }));
        fs.writeFile(outputFilePath, JSON.stringify(extractedData, null, 2), 'utf8', (err) => {
            if (err) {
                console.error('Error writing the file:', err);
                return;
            }
            console.log('Successfully created plant_extract.json');
        });
    } catch (parseErr) {
        console.error('Error parsing JSON string:', parseErr);
    }
});
