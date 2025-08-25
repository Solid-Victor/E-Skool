const https = require('https');
const fs = require('fs');
const path = require('path');

const downloadImage = (url, filename) => {
  return new Promise((resolve, reject) => {
    const filepath = path.join(__dirname, '../public/images', filename);
    const fileStream = fs.createWriteStream(filepath);

    https.get(url, (response) => {
      response.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`Downloaded: ${filename}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
};

const images = [
  {
    url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b',
    filename: 'hero-student.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4',
    filename: 'admin.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754',
    filename: 'teacher.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1543269664-76bc3997d9ea',
    filename: 'parents.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f',
    filename: 'cta-student.jpg'
  },
  {
    url: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg',
    filename: 'stripe.png'
  },
  {
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hubspot_Logo.svg/2560px-Hubspot_Logo.svg.png',
    filename: 'hubspot.png'
  },
  {
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Paystack_Logo.png',
    filename: 'paystack.png'
  }
];

// Create images directory if it doesn't exist
const imagesDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Download all images
Promise.all(images.map(img => downloadImage(img.url, img.filename)))
  .then(() => console.log('All images downloaded successfully!'))
  .catch(err => console.error('Error downloading images:', err)); 