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
      console.log(`EFAPEL 40213: Received message from endpoint ${msg.endpoint.ID}, data: [${data.join(',')}]`);
      
      // Check if message is from endpoint 21 (circuit_1 endpoint)
      if (msg.endpoint.ID === 21 && data && data.length >= 3) { // Changed from 4 to 3 bytes
        let payload = {};
        
        // Analyze the message patterns (similar to 40215)
        if (data[0] === 39) { // Command identifier
          if (data.length === 4) {
            // 4-byte patterns (like 40215)
            if (data[1] === 2 && (data[2] === 247 || data[2] === 244) && data[3] === 255) {
              payload.state_circuit_1 = 'OFF';
              console.log(`EFAPEL 40213: Circuit 1 turned OFF - pattern [${data.join(',')}]`);
              return payload;
            } else if (data[1] === 0 && data[2] === 0 && data[3] === 0) {
              payload.state_circuit_1 = 'OFF';
              console.log('EFAPEL 40213: Status confirmation - Circuit 1 OFF');
              return payload;
            } else if (data[1] === 1 && data[2] === 0 && data[3] === 255) {
              payload.state_circuit_1 = 'ON';
              console.log('EFAPEL 40213: Circuit 1 turned ON via physical switch');
              return payload;
            } else if (data[1] === 3 && data[2] === 255 && data[3] === 0) {
              payload.state_circuit_1 = 'ON';
              console.log('EFAPEL 40213: Status confirmation - Circuit 1 ON');
              return payload;
            }
          } else if (data.length === 3) {
            // 3-byte patterns (observed in logs)
            if (data[1] === 1 && data[2] === 255) {
              // Light turned on - 3 byte pattern
              payload.state_circuit_1 = 'ON';
              console.log(`EFAPEL 40213: Circuit 1 turned ON - 3-byte pattern [${data.join(',')}]`);
              return payload;
            } else if (data[1] === 0 && data[2] === 255) {
              // Light turned off - 3 byte pattern (corrected from logs)
              payload.state_circuit_1 = 'OFF';
              console.log(`EFAPEL 40213: Circuit 1 turned OFF - 3-byte pattern [${data.join(',')}]`);
              return payload;
            } else {
              console.log(`EFAPEL 40213 Debug: Unknown 3-byte pattern [${data.join(',')}] from endpoint ${msg.endpoint.ID}`);
            }
          }
        } else {
          console.log(`EFAPEL 40213 Debug: Unknown pattern [${data.join(',')}] from endpoint ${msg.endpoint.ID}`);
        }
      }
      
      return {};
    },
  },
};



const definition = {
  // Full endpoint fingerprint: 40213 (1-circuit switch) has exactly [8,9,14,21,81,82,83,84,238]
  fingerprint: [{modelID: '0110', endpoints: [{ID:8},{ID:9},{ID:14},{ID:21},{ID:81},{ID:82},{ID:83},{ID:84},{ID:238}]}],
  model: "40213",
  vendor: "EFAPEL-Domus40",
  description: "Circuit Switch Metering D40",
  exposes: [
    e.switch().withEndpoint('circuit_1'),
  ],
  fromZigbee: [fzLocal.efapel_raw_cluster],
  toZigbee: [tz.on_off],
  endpoint: (device) => {
      return {circuit_1: 21};
  },
  configure: async (device, coordinatorEndpoint, logger) => {
    try {
      const endpoint = device.getEndpoint(21);
      if (endpoint) {
        await reporting.bind(endpoint, coordinatorEndpoint, ['genOnOff']);
      }
    } catch (e) {
      // Ignore - device may not support standard binding
    }
  }

};


module.exports = definition;

