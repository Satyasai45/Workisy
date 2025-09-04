const fs = require('fs');
const path = require('path');

async function checkResumes() {
  try {
    console.log('📁 Checking Resume Uploads...\n');
    
    const uploadsDir = path.join(__dirname, 'public', 'uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      console.log('❌ Uploads directory does not exist');
      return;
    }
    
    const files = fs.readdirSync(uploadsDir);
    
    console.log('📄 UPLOADED RESUMES:');
    console.log('===================');
    
    if (files.length === 0) {
      console.log('❌ No resume files found');
    } else {
      files.forEach((file, index) => {
        const filePath = path.join(uploadsDir, file);
        const stats = fs.statSync(filePath);
        
        console.log(`\n${index + 1}. File: ${file}`);
        console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`);
        console.log(`   Uploaded: ${stats.birthtime}`);
        console.log(`   Modified: ${stats.mtime}`);
        console.log('   --------------------');
      });
    }
    
    console.log('\n✅ Resume check completed!');
    
  } catch (error) {
    console.error('❌ Error checking resumes:', error.message);
  }
}

checkResumes();
