import {
	Client,
    CommandInteraction, 
    InteractionResponse, 
    SlashCommandBuilder, 
    SlashCommandStringOption 
} from "discord.js";

import axios from "axios";
import { load } from "cheerio"

import { CurrentGame } from "../types";

const option = new SlashCommandStringOption()
    .setName("weapon")
    .setDescription("Weapon in Helldivers 2")
    .setRequired(true);

export const data = new SlashCommandBuilder()
    .setName("stats")
    .setDescription("Shows the stats of a weapon in Helldivers 2")
    .addStringOption(option);

export async function execute(client: Client, interaction:CommandInteraction, currentGame: CurrentGame) {
    
    if (!interaction.isChatInputCommand()) {
        return;
    }
    
	const weaponMap = new Map([
		["liberator", "AR-23_Liberator"],
		["liberator penetrator", "AR-23P_Liberator_Penetrator"],
		["liberator concussive", "AR-23C_Liberator_Concussive"],
		["assault rifle", "StA-52_Assault_Rifle"],
		["liberator carbine", "AR-23A_Liberator_Carbine"],
		["tenderizer", "AR-61_Tenderizer"],
		["adjudicator", "BR-14_Adjudicator"],
		["constitution", "R-2124_Constitution"],
		["deadeye", "R-6_Deadeye"],
		["diligence", "R-63_Diligence"],
		["diligence counter sniper", "R-63CS_Diligence_Counter_Sniper"],
		["accelerator rifle", "PLAS-39_Accelerator_Rifle"],
		["knight", "MP-98_Knight"],
		["smg", "StA-11_SMG"],
		["reprimand", "SMG-32_Reprimand"],
		["defender", "SMG-37_Defender"],
		["pummeler", "SMG-72_Pummeler"],
		["punisher", "SG-8_Punisher"],
		["slugger", "SG-8S_Slugger"],
		["halt", "SG-20_Halt"],
		["cookout", "SG-451_Cookout"],
		["breaker", "SG-225_Breaker"],
		["breaker spray&pray", "SG-225SP_Breaker_Spray%26Pray"],
		["breaker incendiary", "SG-225IE_Breaker_Incendiary"],
		["exploding crossbow", "CB-9_Exploding_Crossbow"],
		["eruptor", "R-36_Eruptor"],
		["punisher plasma", "SG-8P_Punisher_Plasma"],
		["blitzer", "ARC-12_Blitzer"],
		["scythe", "LAS-5_Scythe"],
		["sickle", "LAS-16_Sickle"],
		["double-edge sickle", "LAS-17_Double-Edge_Sickle"],
		["scorcher", "PLAS-1_Scorcher"],
		["purifier", "PLAS-101_Purifier"],
		["torcher", "FLAM-66_Torcher"],
		["dominator", "JAR-5_Dominator"]
	]);

    const baseURL = "https://helldivers.wiki.gg/wiki/";
    const argumentWeapon = interaction.options.getString("weapon") as string;
	var searchedWeapon = weaponMap.get(argumentWeapon);

	if (searchedWeapon == undefined) {
		searchedWeapon = argumentWeapon;
	}

    console.log("Scraping: " + baseURL + searchedWeapon);
    
    const response = await axios.get(baseURL + searchedWeapon)
    .catch(function (error) {
        const errorString = "Error: ";

        if (error.response) {
        	// The request was made and the server responded with a status code
        	// that falls out of the range of 2xx
        	console.log(errorString + error.response.status);
        } else if (error.request) {
        	// The request was made but no response was received
        	// `error.request` is an instance of XMLHttpRequest in the browser 
        	// and an instance of http.ClientRequest in node.js
        	console.log(errorString + error.request);
        } else {
        	// Something happened in setting up the request that triggered an Error
        	console.log(errorString + error.message);
        }

        return interaction.reply("Could not retrive stats");
      });

    if (response instanceof InteractionResponse) {
        return response;
    }

    const html = response.data;
    const $ = load(html);

    const weaponDamage1 = $("#mw-content-text")
    .find('section.pi-item:nth-child(4)')
    .find('div.pi-item:nth-child(4)')
    .find('h3')
    .html() as string;

    const weaponDamage2 = $("#mw-content-text")
    .find('section.pi-item:nth-child(4)')
    .find('div.pi-item:nth-child(4)')
    .find('div')
    .find('a:nth-child(2)')
    .find('span')
    .html() as string;
    
    var weaponDamage = weaponDamage1 + ": " + weaponDamage2;
    
    const secondWeaponDamage = $("#mw-content-text")
    .find('section.pi-item:nth-child(4)')
    .find('div.pi-item:nth-child(4)')
    .find('div:nth-child(2)')
    .find('p')
    .find('a:nth-child(2)')
    .find('span')
    .html() as string;
	
    if (secondWeaponDamage != null) {
    	weaponDamage += ", " + secondWeaponDamage;
    }
	
    const maxPenetration1 = $("#mw-content-text")
    .find('section.pi-item:nth-child(4)')
    .find('div.pi-item:nth-child(5)')
    .find('h3')
    .html() as string;
  
    const maxPenetration2 = $("#mw-content-text")
    .find('section.pi-item:nth-child(4)')
    .find('div.pi-item:nth-child(5)')
    .find('div:nth-child(2)')
    .find('span:nth-child(1)')
    .find('a:nth-child(2)')
    .html() as string;

    const maxPenetration = maxPenetration1 + ": " + maxPenetration2;
	
	var statsString = weaponDamage + "\n" + maxPenetration;

	const arbritraryUpperLimit = 20;
	var currentDivIndex = 6;

    while (currentDivIndex < arbritraryUpperLimit) {
		const currentDivString = "div.pi-item:nth-child(" + currentDivIndex + ")";
		const currentStatString1 = $("#mw-content-text")
		.find('section.pi-item:nth-child(4)')
		.find(currentDivString)
		.find('h3')
		.html() as string;

		if (currentStatString1 == null) {
			break;
		}
		
		const currentStatString2 = $("#mw-content-text")
		.find('section.pi-item:nth-child(4)')
		.find(currentDivString)
		.find('div:nth-child(2)')
		.html() as string;
		
		const currentStatString = "\n" 
		+ currentStatString1 
		+ ": " 
		+ currentStatString2;

		statsString += currentStatString;
		currentDivIndex++;
    }
	
	statsString = statsString.replaceAll("&nbsp;", "");
	statsString = statsString.replaceAll(/\<[^\>]*\>{1}/g, "");
    return interaction.reply(statsString);
}