import fs from 'node:fs';
import path from 'node:path';
import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';
import { getRandomInt } from '../../util/helpers';
import { Command } from '../../types/command';

const WEDNESDAY = 'WEDNESDAY';
const DEFAULT_WEDNESDAY_URL = 'https://i.redd.it/gba4qos3ncoe1.jpeg';
const WEDNESDAY_DATA_PATH = path.join(process.cwd(), 'data', 'wednesday.json');

interface WednesdayChild {
	data: {
		url_overridden_by_dest?: string;
		url?: string;
	};
}

interface WednesdayData {
	data: {
		children: WednesdayChild[];
	};
}

let wednesdayCache: WednesdayData | null = null;

function getWednesdayData(): WednesdayData {
	if (!wednesdayCache) {
		const raw = fs.readFileSync(WEDNESDAY_DATA_PATH, 'utf-8');
		wednesdayCache = JSON.parse(raw) as WednesdayData;
	}
	return wednesdayCache;
}

function getRandomWednesdayURL(): string {
	const { children } = getWednesdayData().data;
	if (children.length === 0) return DEFAULT_WEDNESDAY_URL;
	const max = children.length - 1;
	const randomNumber = getRandomInt(0, max);
	console.log(randomNumber);
	const child = children[randomNumber].data;
	return child.url_overridden_by_dest || child.url || DEFAULT_WEDNESDAY_URL;
}

const command: Command = {
	global: true,
	data: new SlashCommandBuilder().setName('day').setDescription('Return today\'s day'),
	async execute(interaction: ChatInputCommandInteraction): Promise<void> {
		const dayOfWeekName = new Date().toLocaleString('en-US', { weekday: 'long' });
		console.log(`Day is ${dayOfWeekName}`);

		if (dayOfWeekName.toUpperCase() === WEDNESDAY) {
			const url = getRandomWednesdayURL();
			await interaction.reply(`It's ${WEDNESDAY} my dudes!\n${url}`);
		}
		else {
			await interaction.reply(`Today is ${dayOfWeekName}`);
		}
	},
};

export default command;