const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../public/plant.json');

fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
        console.error('Error reading the file:', err);
        return;
    }

    try {
        const plantData = JSON.parse(data);

        plantData.plants.forEach(plant => {
            const id = plant.plant_id;
            if (id && id.startsWith('PLT')) {
                const numStr = id.substring(3);
                const num = parseInt(numStr, 10);
                if (!isNaN(num)) {
                    const newNum = num - 1;
                    const newNumStr = String(newNum).padStart(numStr.length, '0');
                    plant.plant_id = 'PLT' + newNumStr;
                }
            }
        });

        fs.writeFile(filePath, JSON.stringify(plantData, null, 2), 'utf8', (err) => {
            if (err) {
                console.error('Error writing the file:', err);
                return;
            }
            console.log('Successfully updated plant IDs in plant.json');
        });
    } catch (parseErr) {
        console.error('Error parsing JSON string:', parseErr);
    }
});
