// No device list needed - matched automatically by endpoint profile

const fz = require('zigbee-herdsman-converters/converters/fromZigbee');
const tz = require('zigbee-herdsman-converters/converters/toZigbee');
const exposes = require('zigbee-herdsman-converters/lib/exposes');
const reporting = require('zigbee-herdsman-converters/lib/reporting');
const utils = require('zigbee-herdsman-converters/lib/utils');
const globalStore = require('zigbee-herdsman-converters/lib/store');
const e = exposes.presets;
const ea = exposes.access;

// Custom fromZigbee converter for raw cluster 61440 messages
const fzLocal = {
  efapel_raw_cluster: {
    cluster: 61440, // 0xF000 - proprietary cluster
    type: ['raw'],
    convert: (model, msg, publish, options) => {
      // Handle incoming raw messages from physical switch operations
      const data = msg.data;
      
      // Debug: Log all incoming messages to this cluster
      console.log(`EFAPEL 40226: Received message from endpoint ${msg.endpoint.ID}, data: [${data.join(',')}]`);
      
      // The 40226 is a push button switch that sends commands
      // We might not need to return state here, but log for debugging
      return {};
    },
  },
};

const definition = {
  // Full endpoint fingerprint: 40226 (4-gang push button) has exactly [8,14,81,82,83,84,238] - notably no ep9
  fingerprint: [{modelID: '0110', endpoints: [{ID:8},{ID:14},{ID:81},{ID:82},{ID:83},{ID:84},{ID:238}]}],
  model: "40226",
  vendor: "EFAPEL-Domus40",
  description: "4-Gang Push Button D40",
  exposes: [
    e.switch().withEndpoint('left'),
    e.switch().withEndpoint('right'),
  ],
  fromZigbee: [
    fzLocal.efapel_raw_cluster,
  ],
  toZigbee: [],
  // toZigbee: [tz.light_onoff_brightness], //working
  endpoint: (device) => {
      return {left: 8, right: 82};
  },
  configure: async (device, coordinatorEndpoint, logger) => {
    // Simplified configure function for compatibility
    try {
      const endpoint = device.getEndpoint(8);
      // Minimal configuration for push buttons
    } catch (error) {
      logger.warn(`EFAPEL 40226: Configure failed: ${error.message}`);
    }
  }

};

module.exports = definition;
