const fs = require('fs');
const path = require('path');

const directory = 'c:/Users/Mangesh/Desktop/insta/BACKEND/src/main/java/com/chat/controller';
const files = fs.readdirSync(directory);

for (const filename of files) {
    if (filename.endsWith('.java')) {
        const filepath = path.join(directory, filename);
        const content = fs.readFileSync(filepath, 'utf-8');

        let new_content = content.replace(/@PathVariable\s+([A-Za-z0-9_<>.]+)\s+([A-Za-z0-9_]+)/g, '@PathVariable("$2") $1 $2');
        new_content = new_content.replace(/@RequestParam\s+([A-Za-z0-9_<>.]+)\s+([A-Za-z0-9_]+)/g, '@RequestParam("$2") $1 $2');

        if (new_content !== content) {
            fs.writeFileSync(filepath, new_content, 'utf-8');
            console.log(`Updated ${filename}`);
        }
    }
}
