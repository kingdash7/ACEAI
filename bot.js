const { Client, GatewayIntentBits, EmbedBuilder, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ]
});

const AURA_FILE = 'aura_data.json';

// Aura levels
const AURA_LEVELS = {
  'NPC': [0, 999],
  'Normal': [1000, 4999],
  'Locked In': [5000, 14999],
  'Certified': [15000, 49999],
  'Menace': [50000, 99999],
  'Sigma': [100000, 499999],
  'Aura God': [500000, Infinity]
};

// Load aura data
function loadAuraData() {
  if (fs.existsSync(AURA_FILE)) {
    return JSON.parse(fs.readFileSync(AURA_FILE, 'utf8'));
  }
  return {};
}

// Save aura data
function saveAuraData(data) {
  fs.writeFileSync(AURA_FILE, JSON.stringify(data, null, 2));
}

// Get aura level
function getAuraLevel(aura) {
  for (const [level, [min, max]] of Object.entries(AURA_LEVELS)) {
    if (aura >= min && aura <= max) return level;
  }
  return 'Aura God';
}

let auraData = loadAuraData();

// Positive aura events
const POSITIVE_AURA = [
  { msg: '+10000 aura for locking in', amount: 10000, emoji: '🔥' },
  { msg: '+5000 aura for carrying', amount: 5000, emoji: '💪' },
  { msg: '+69 aura for existing', amount: 69, emoji: '😎' },
  { msg: '+15000 aura for being a menace', amount: 15000, emoji: '👿' },
  { msg: '+3000 aura for the clutch', amount: 3000, emoji: '⚡' },
  { msg: '+8000 aura for hard carrying', amount: 8000, emoji: '🏆' },
  { msg: '+25000 aura for being a certified menace', amount: 25000, emoji: '⚙️' },
  { msg: '+12000 aura for sigma energy', amount: 12000, emoji: '👑' },
  { msg: '+7000 aura for not yapping', amount: 7000, emoji: '🤐' },
  { msg: '+4200 aura for the vibes', amount: 4200, emoji: '✨' },
];

// Negative aura events
const NEGATIVE_AURA = [
  { msg: '-999 aura for yapping', amount: 999, emoji: '💀' },
  { msg: '-100000 aura for being NPC', amount: 100000, emoji: '🧌' },
  { msg: '-5000 aura for crashing out on stream', amount: 5000, emoji: '💥' },
  { msg: '-2000 aura for mid vibes', amount: 2000, emoji: '🤢' },
  { msg: '-10000 aura for falling off', amount: 10000, emoji: '📉' },
  { msg: '-500 aura for the worst take ever', amount: 500, emoji: '🤡' },
  { msg: '-15000 aura for getting cooked', amount: 15000, emoji: '🍳' },
  { msg: '-8000 aura for being deadweight', amount: 8000, emoji: '📦' },
  { msg: '-3000 aura for no cap debunked', amount: 3000, emoji: '🚫' },
  { msg: '-7777 aura for the L', amount: 7777, emoji: '🅰️' },
];

const levelColors = {
  'NPC': 0x808080,
  'Normal': 0x0099ff,
  'Locked In': 0xff9900,
  'Certified': 0xffcc00,
  'Menace': 0xff0000,
  'Sigma': 0x9900ff,
  'Aura God': 0xffd700
};

client.on('ready', () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
  console.log('🔥 Commands loaded: !aura, !cook, !npc, !crashout, !motioncheck, !vibecheck, !aurastats, !leaderboard');
});

client.on('messageCreate', async (message) => {
  if (!message.content.startsWith('!') || message.author.bot) return;

  const args = message.content.slice(1).split(/\s+/);
  const command = args[0].toLowerCase();

  // !aura @user
  if (command === 'aura') {
    const member = message.mentions.members.first();
    if (!member) {
      return message.reply('❌ Mention a user! `!aura @user`');
    }

    const userId = member.id;

    if (!auraData[userId]) {
      auraData[userId] = { aura: 5000, name: member.user.username, history: [] };
    }

    // Random event
    const isPositive = Math.random() > 0.5;
    const event = isPositive 
      ? POSITIVE_AURA[Math.floor(Math.random() * POSITIVE_AURA.length)]
      : NEGATIVE_AURA[Math.floor(Math.random() * NEGATIVE_AURA.length)];

    if (isPositive) {
      auraData[userId].aura += event.amount;
    } else {
      auraData[userId].aura -= event.amount;
    }

    if (auraData[userId].aura < 0) {
      auraData[userId].aura = 0;
    }

    const currentAura = auraData[userId].aura;
    const level = getAuraLevel(currentAura);

    if (!auraData[userId].history) {
      auraData[userId].history = [];
    }
    auraData[userId].history.push({
      event: event.msg,
      timestamp: new Date().toISOString()
    });

    saveAuraData(auraData);

    const embed = new EmbedBuilder()
      .setDescription(`${event.emoji} **${member.user.username}** ${event.msg}\n\n**Current Aura:** ${currentAura.toLocaleString()}\n**Level:** ${level}`)
      .setColor(levelColors[level])
      .setAuthor({ name: member.user.username, iconURL: member.user.displayAvatarURL() })
      .setFooter({ text: 'Aura updated!' });

    message.reply({ embeds: [embed] });
  }

  // !aurastats @user
  if (command === 'aurastats') {
    const member = message.mentions.members.first() || message.member;
    const userId = member.id;

    if (!auraData[userId]) {
      return message.reply(`❌ ${member.user.username} has no aura data yet! Use \`!aura @${member.user.username}\` to start.`);
    }

    const data = auraData[userId];
    const currentAura = data.aura;
    const level = getAuraLevel(currentAura);

    const embed = new EmbedBuilder()
      .setTitle(`${member.user.username}'s Aura Stats`)
      .setColor(levelColors[level])
      .addFields(
        { name: 'Current Aura', value: `**${currentAura.toLocaleString()}**`, inline: false },
        { name: 'Level', value: level, inline: true },
        { name: 'Tier Progress', value: `📊 ${level}`, inline: true }
      )
      .setThumbnail(member.user.displayAvatarURL());

    if (data.history && data.history.length > 0) {
      const lastEvents = data.history.slice(-3).reverse();
      const historyText = lastEvents.map(e => `• ${e.event}`).join('\n');
      embed.addFields({ name: 'Recent Events', value: historyText, inline: false });
    }

    message.reply({ embeds: [embed] });
  }

  // !leaderboard
  if (command === 'leaderboard') {
    if (Object.keys(auraData).length === 0) {
      return message.reply('❌ No aura data yet! Start using `!aura` to populate the leaderboard.');
    }

    const sorted = Object.entries(auraData)
      .sort((a, b) => b[1].aura - a[1].aura)
      .slice(0, 10);

    const medals = ['🥇', '🥈', '🥉'];
    let leaderboardText = '';

    sorted.forEach((entry, idx) => {
      const [userId, data] = entry;
      const medal = idx < 3 ? medals[idx] : `${idx + 1}️⃣`;
      const level = getAuraLevel(data.aura);
      leaderboardText += `${medal} **${data.name}** - ${data.aura.toLocaleString()} aura [${level}]\n`;
    });

    const embed = new EmbedBuilder()
      .setTitle('🏆 AURA LEADERBOARD 🏆')
      .setDescription(leaderboardText)
      .setColor(0xffcc00)
      .setFooter({ text: 'Updated real-time. The grind never stops.' });

    message.reply({ embeds: [embed] });
  }

  // !cook @user
  if (command === 'cook') {
    const member = message.mentions.members.first();
    if (!member) {
      return message.reply('❌ Mention a user! `!cook @user`');
    }

    const cookMessages = [
      `🍳 ${member} just got COOKED. They're medium-rare at best.`,
      `🔥 Bro ${member} is DONE. Someone call the fire department.`,
      `☠️ ${member} is certified cooked. No recovery from this L.`,
      `🍳 That's a wrap for ${member}. They're well-done.`,
      `💀 ${member} said that? They're cooked fr fr.`,
      `🔥 COOKED! ${member} needs a hospital, not a kitchen.`,
      `🍳 ${member} looking like a burnt steak right now.`,
      `💯 ${member} just experienced third-degree burns.`,
    ];

    message.reply(cookMessages[Math.floor(Math.random() * cookMessages.length)]);
  }

  // !npc @user
  if (command === 'npc') {
    const member = message.mentions.members.first();
    if (!member) {
      return message.reply('❌ Mention a user! `!npc @user`');
    }

    const npcMessages = [
      `🧌 ${member} detected. NPC behavior confirmed.`,
      `🤖 ${member} is giving full NPC energy rn fr.`,
      `💀 No personality detected. ${member} = NPC.`,
      `🧌 ${member} fr fr one of those NPCs that just stands there.`,
      `🤖 POV: ${member} is the guy standing in the corner of spawn.`,
      `☠️ ${member} has entered NPC mode. No thoughts, head empty.`,
      `🧌 ${member} is a closeted NPC fr.`,
      `🤖 BEEP BOOP. ${member} is just repeating the same dialogue.`,
    ];

    message.reply(npcMessages[Math.floor(Math.random() * npcMessages.length)]);
  }

  // !crashout
  if (command === 'crashout') {
    const crashoutMessages = [
      '⚠️ **CRASHOUT ALERT** ⚠️\n💥 Someone just completely lost it!',
      '🚨 **DEFCON 1** 🚨\nSomeone just had a certified meltdown!',
      '💀 **A WILD CRASHOUT APPEARED!**\nThis stream is NOT the vibe rn.',
      '🔥 **CHAOS UNLOCKED** 🔥\nTHE VIBES ARE RUINED!',
      '⚡ **FULL TILT MODE ACTIVATED** ⚡\nThis is getting dark...',
      '🌪️ **TORNADO WARNING** 🌪️\nStay in the basement!',
      '📉 **STOCK MARKET CRASH** 📉\nEverything is falling!',
      '☠️ **TERMINAL VELOCITY** ☠️\nThere\'s no coming back from this.',
    ];

    const embed = new EmbedBuilder()
      .setDescription(crashoutMessages[Math.floor(Math.random() * crashoutMessages.length)])
      .setColor(0xff0000);

    message.reply({ embeds: [embed] });
  }

  // !motioncheck
  if (command === 'motioncheck') {
    const motions = [
      '🟢 Motion status: **LOCKED IN**. We\'re cooking!',
      '🟡 Motion status: **MID**. Could be better.',
      '🔴 Motion status: **CRASHED OUT**. This is not it chief.',
      '🟢 Motion status: **MENACE MODE**. This is going crazy.',
      '🟡 Motion status: **GLAZED**. We\'re coasting.',
      '🟢 Motion status: **SIGMA MODE**. Unstoppable energy.',
      '🔴 Motion status: **BROKE**. Time to get it back.',
      '🟢 Motion status: **AYAYA**. We\'re VIBING.',
      '🟡 Motion status: **SUSPENDED**. In Limbo.',
      '🟢 Motion status: **TRANSCENDENT**. We\'re beyond.',
    ];

    message.reply(motions[Math.floor(Math.random() * motions.length)]);
  }

  // !vibecheck
  if (command === 'vibecheck') {
    const vibes = [
      '✅ Vibe Status: **IMMACULATE**. 10/10 energy.',
      '❌ Vibe Status: **UNHINGED**. This is cooked.',
      '⚠️ Vibe Status: **QUESTIONABLE**. Something\'s off.',
      '✅ Vibe Status: **ELITE**. We\'re on top of the world.',
      '❌ Vibe Status: **DESTROYED**. Everything is falling apart.',
      '⚠️ Vibe Status: **SUSPENDED**. Hold tight.',
      '✅ Vibe Status: **SEROTONIN LEVELS HIGH**. This is it.',
      '❌ Vibe Status: **CRITICAL**. SOS SOS SOS.',
      '✅ Vibe Status: **PRISTINE**. No notes.',
      '❌ Vibe Status: **COOKED**. Call an ambulance.',
    ];

    message.reply(vibes[Math.floor(Math.random() * vibes.length)]);
  }
});

client.login(process.env.DISCORD_TOKEN);