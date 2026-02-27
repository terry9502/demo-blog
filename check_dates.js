const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const postsDirectory = path.join(__dirname, 'src/content/posts');

function getAllFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(fullPath));
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = getAllFiles(postsDirectory);

console.log('Checking dates in posts...');

files.forEach(file => {
  const fileContents = fs.readFileSync(file, 'utf8');
  const { data } = matter(fileContents);
  
  const dateStr = data.date;
  const dateObj = new Date(dateStr);
  
  if (!dateStr) {
    console.error(`[MISSING DATE] ${file}`);
  } else if (isNaN(dateObj.getTime())) {
    console.error(`[INVALID DATE] ${file} (Value: "${dateStr}")`);
  }
});

console.log('Check complete.');
