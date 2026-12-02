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
      console.log(`EFAPEL 40214: Received message from endpoint ${msg.endpoint.ID}, data: [${data.join(',')}]`);
      
      let payload = {};
      
      // Check if message is from endpoint 21 (circuit_1) or 22 (circuit_2)
      if (data && data.length >= 3 && data[0] === 39) { // Changed to 3 bytes and moved command check
        if (msg.endpoint.ID === 21) {
          // Circuit 1
          if (data.length === 4) {
            // 4-byte patterns (like 40215)
            if (data[1] === 2 && (data[2] === 247 || data[2] === 244) && data[3] === 255) {
              payload.state_circuit_1 = 'OFF';
              console.log(`EFAPEL 40214: Circuit 1 turned OFF - 4-byte pattern [${data.join(',')}]`);
            } else if (data[1] === 0 && data[2] === 0 && data[3] === 0) {
              payload.state_circuit_1 = 'OFF';
              console.log('EFAPEL 40214: Status confirmation - Circuit 1 OFF');
            } else if (data[1] === 1 && data[2] === 0 && data[3] === 255) {
              payload.state_circuit_1 = 'ON';
              console.log('EFAPEL 40214: Circuit 1 turned ON via physical switch');
            } else if (data[1] === 3 && data[2] === 255 && data[3] === 0) {
              payload.state_circuit_1 = 'ON';
              console.log('EFAPEL 40214: Status confirmation - Circuit 1 ON');
            }
          } else if (data.length === 3) {
            // 3-byte patterns (like 40213)
            if (data[1] === 1 && data[2] === 255) {
              payload.state_circuit_1 = 'ON';
              console.log(`EFAPEL 40214: Circuit 1 turned ON - 3-byte pattern [${data.join(',')}]`);
            } else if (data[1] === 0 && data[2] === 255) {
              payload.state_circuit_1 = 'OFF';
              console.log(`EFAPEL 40214: Circuit 1 turned OFF - 3-byte pattern [${data.join(',')}]`);
            }
          }
        } else if (msg.endpoint.ID === 22) {
          // Circuit 2
          if (data.length === 4) {
            // 4-byte patterns (like 40215)
            if (data[1] === 2 && (data[2] === 247 || data[2] === 244) && data[3] === 255) {
              payload.state_circuit_2 = 'OFF';
              console.log(`EFAPEL 40214: Circuit 2 turned OFF - 4-byte pattern [${data.join(',')}]`);
            } else if (data[1] === 0 && data[2] === 0 && data[3] === 0) {
              payload.state_circuit_2 = 'OFF';
              console.log('EFAPEL 40214: Status confirmation - Circuit 2 OFF');
            } else if (data[1] === 1 && data[2] === 0 && data[3] === 255) {
              payload.state_circuit_2 = 'ON';
              console.log('EFAPEL 40214: Circuit 2 turned ON via physical switch');
            } else if (data[1] === 3 && data[2] === 255 && data[3] === 0) {
              payload.state_circuit_2 = 'ON';
              console.log('EFAPEL 40214: Status confirmation - Circuit 2 ON');
            }
          } else if (data.length === 3) {
            // 3-byte patterns (like 40213)
            if (data[1] === 1 && data[2] === 255) {
              payload.state_circuit_2 = 'ON';
              console.log(`EFAPEL 40214: Circuit 2 turned ON - 3-byte pattern [${data.join(',')}]`);
            } else if (data[1] === 0 && data[2] === 255) {
              payload.state_circuit_2 = 'OFF';
              console.log(`EFAPEL 40214: Circuit 2 turned OFF - 3-byte pattern [${data.join(',')}]`);
            }
          }
        }
        
        if (Object.keys(payload).length === 0) {
          console.log(`EFAPEL 40214 Debug: Unknown pattern [${data.join(',')}] from endpoint ${msg.endpoint.ID}`);
        }
      }
      
      return payload;
    },
  },
};



const definition = {
  // Full endpoint fingerprint: 40214 (2-circuit switch) has exactly [8,9,14,21,22,81,82,83,84,238]
  fingerprint: [{modelID: '0110', endpoints: [{ID:8},{ID:9},{ID:14},{ID:21},{ID:22},{ID:81},{ID:82},{ID:83},{ID:84},{ID:238}]}],
  model: "40214",
  vendor: "EFAPEL-Domus40",
  description: "2 Circuit Switch Metering D40",
  exposes: [
    e.switch().withEndpoint('circuit_1'),
    e.switch().withEndpoint('circuit_2'),
  ],
  fromZigbee: [fzLocal.efapel_raw_cluster],
  toZigbee: [tz.on_off],
  endpoint: (device) => {
      return {circuit_1: 21, circuit_2: 22};
  },
  configure: async (device, coordinatorEndpoint, logger) => {
    try {
      const ep21 = device.getEndpoint(21);
      const ep22 = device.getEndpoint(22);
      if (ep21) await reporting.bind(ep21, coordinatorEndpoint, ['genOnOff']);
      if (ep22) await reporting.bind(ep22, coordinatorEndpoint, ['genOnOff']);
    } catch (e) {
      // Ignore - device may not support standard binding
    }
  }

};

module.exports = definition;

