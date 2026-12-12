#!/usr/bin/env node

/**
 * FastChat Plug & Play - Quick Deploy Script
 * Works best with Vercel
 */

const { execSync } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');

const exec = promisify(execSync);
const chalk = {
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  reset: () => '\x1b[0m',
};

console.log('🚀 FastChat Plug & Play - Quick Deploy\n');
console.log('=' .repeat(50) + '\n');

console.log('📋 Deployment Options:\n');
console.log('1️⃣  Vercel (Recommended - FREE better) 🎉');
console.log('2️⃣  StackBlitz (No account needed)');
console.log('3️⃣  Render (FREE tier available)');
console.log('4️⃣  Just open server.js locally\n');

const readline = require('readline').createInterface({
  input: process.stdin,
  output: process.stdout
});

readline.question('Choose an option (1-4): ', (answer) => {
  const option = answer.trim();

  switch (option) {
    case '1':
      deployVercel();
      break;
    case '2':
      deployStackBlitz();
      break;
    case '3':
      deployRender();
      break;
    case '4':
      deployLocal();
      break;
    default:
      console.log(chalk.red('\n❌ Invalid option! Try again.\n'));
      readline.close();
  }
});

async function deployVercel() {
  console.log('\n' + '=' .repeat(50));
  console.log(chalk.blue('🚀 Deploying to Vercel...\n'));

  try {
    console.log('🔴 Checking if Vercel is installed...');

    execSync('vercel --version', { stdio: 'pipe' });

    console.log(chalk.green('✅ Vercel is installed!\n'));

    console.log(chalk.yellow('💡 Need an account?'));
    console.log('   1. Go to https://vercel.com/new\n');
    console.log('   2. Sign up for FREE\n');
    console.log(chalk.yellow('   3. Paste this code section or upload files\n'));

    console.log(chalk.green('🚀 Ready to deploy!'));
    console.log('   Run: vercel -y\n');

    console.log(chalk.green('✅ Expected deployment URL:'));
    console.log('   https://[your-unique-name].vercel.app\n');

    console.log(chalk.yellow('📱 Share this URL with friends!'));

    readline.close();
  } catch (error) {
    console.log(chalk.yellow('\n⚠️  Vercel is not installed yet.\n'));

    console.log(chalk.blue('📥 Install Vercel now:\n'));
    console.log('   npm install -g vercel\n');

    console.log(chalk.blue('📝 Then deploy:\n'));
    console.log('   cd vercel-plug-play\n');
    console.log('   vercel -y\n');

    readline.close();
  }
}

async function deployStackBlitz() {
  console.log('\n' + '=' .repeat(50));
  console.log(chalk.blue('⚡ Deploying to StackBlitz...\n'));

  console.log(chalk.yellow('📋 Steps:\n'));
  console.log('   1. Go to https://stackblitz.com/ide\n');
  console.log('   2. Connect your GitHub account\n');
  console.log('   3. Create a new workspace\n');
  console.log('   4. Import this repository:\n');
  console.log('      -> user/fastchat-plug-n-play\n');
  console.log('   5. Click "Deploy"\n');

  console.log(chalk.green('✓ You get a live URL instantladly!\n'));

  readline.close();
}

async function deployRender() {
  console.log('\n' + '=' .repeat(50));
  console.log(chalk.blue('🚀 Deploying to Render...\n'));

  console.log(chalk.yellow('📋 Steps:\n'));
  console.log('   1. Go to https://render.com\n');
  console.log('   2. Click "New +"\n');
  console.log('   3. Choose "Web Service"\n');
  console.log('   4. Connect your GitHub repo\n');
  console.log('   5. Build: npm install && npm start\n');
  console.log('   6. Start: ?\n');

  console.log(chalk.yellow('   📝 Note: Render has 750 hours/month free\n'));

  console.log(chalk.green('✓ Get your free URL!\n'));

  readline.close();
}

async function deployLocal() {
  console.log('\n' + '=' .repeat(50));
  console.log(chalk.blue('💻 Running locally...\n'));

  try {
    execSync('node -v', { stdio: 'pipe' });
    console.log(chalk.green('✓ Node.js installed!\n'));

    execSync('npm install', { stdio: 'inherit' });
    console.log(chalk.green('✓ Dependencies installed!\n'));

    execSync('node index.html', { stdio: 'inherit' });

    console.log(chalk.yellow('\n📱 Open localhost in your browser!\n'));
  } catch (error) {
    console.log(chalk.red('\n❌ Error running locally:\n'));
    console.log(error.message);
  }

  readline.close();
}

// Quick deploy for Vercel CLI
if (require.main === module) {
  deployVercel();
}
