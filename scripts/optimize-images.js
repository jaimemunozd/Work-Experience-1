const sharp = require("sharp");
const path = require("path");

const imagesDir = path.join(__dirname, "../public/images");

const widths = [480, 800, 1200, 1920];
const images = [
  "hero-weekly-plan.jpg",
  "playbook-reviews.jpg",
  "playbook-rebooking.jpg",
  "playbook-referrals.jpg",
  "feature-goal-builder.jpg",
  "feature-monday-checkin.jpg",
  "feature-growth-plan.jpg",
  "team-workshop.jpg",
];

async function optimizeImage(imageName) {
  const inputPath = path.join(imagesDir, imageName);
  const metadata = await sharp(inputPath).metadata();
  const baseName = imageName.replace(".jpg", "");
  for (const width of widths) {
    if (width > metadata.width) {
      continue;
    }
    const outputName = `${baseName}-${width}.webp`;
    const outputPath = path.join(imagesDir, outputName);

    await sharp(inputPath)
      .resize({ width: width })
      .webp({ quality: 80 })
      .toFile(outputPath);
    console.log(`Successfully generated: ${outputName}`);
  }
}

async function optimizeAllImages() {
  for (const image of images) {
    await optimizeImage(image);
  }
}

optimizeAllImages();
