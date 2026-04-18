import os
import re

directory = 'c:/Users/Mangesh/Desktop/insta/BACKEND/src/main/java/com/chat/controller'
for filename in os.listdir(directory):
    if filename.endswith('.java'):
        filepath = os.path.join(directory, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = re.sub(r'@PathVariable\s+([A-Za-z0-9_<>\.]+)\s+([A-Za-z0-9_]+)', r'@PathVariable("\2") \1 \2', content)
        new_content = re.sub(r'@RequestParam\s+([A-Za-z0-9_<>\.]+)\s+([A-Za-z0-9_]+)', r'@RequestParam("\2") \1 \2', new_content)
        
        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f'Updated {filename}')
