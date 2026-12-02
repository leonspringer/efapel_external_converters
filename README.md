# Efapel Domus40 External Converter for Zigbee2MQTT

An external converter for Efapel Domus40 to Zigbee2MQTT. This information was created in the context of Home Assistant with the Zigbee2MQTT plugin installed, so there may be discrepancies between this and your specific setup.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Supported Models](#supported-models)
- [Issues](#issues)

## Installation

### Step 1: Download the Release
1. Go to the [Releases page](https://github.com/leonspringer/efapel_external_converters/releases) on GitHub.
2. Find the latest release version (e.g., v0.2.0).
3. Download the `Source code (zip)` file.
4. Unzip the downloaded file to a folder on your computer.

### Step 2: Copy the Converter Files
1. Open the unzipped folder - you should see files named `efapel_40213.js`, `efapel_40214.js`, etc.
2. On your system running Zigbee2MQTT, navigate to: `config/zigbee2mqtt/external_converters/`
   - If the `external_converters` folder doesn't exist, create it.
   - Note: On Home Assistant, this is typically at: `/homeassistant/zigbee2mqtt/external_converters/` or `config/zigbee2mqtt/external_converters/`
3. Copy the `.js` files from the unzipped folder into the `external_converters` directory.

### Step 3: Restart Zigbee2MQTT
1. In Home Assistant or Zigbee2MQTT, restart the Zigbee2MQTT service/add-on.
2. Check the logs to confirm the converters loaded successfully. You should see messages like:
    ```
    [2025-01-30 19:50:36] info: z2m: Loaded external converter 'efapel_40213.js'.
    [2025-01-30 19:50:36] info: z2m: Loaded external converter 'efapel_40214.js'.
    [2025-01-30 19:50:36] info: z2m: Loaded external converter 'efapel_40215.js'.
    [2025-01-30 19:50:36] info: z2m: Loaded external converter 'efapel_40218.js'.
    [2025-01-30 19:50:36] info: z2m: Loaded external converter 'efapel_40226.js'.
    ```

## Usage

1. **Pair your Efapel device** with Zigbee2MQTT:
   - In the Zigbee2MQTT UI, enable pairing mode.
   - Put your Efapel device into pairing mode (instructions in the device manual: [Efapel Manuals](https://www.manualslib.com/brand/efapel/)).
   - Wait for the device to appear in Zigbee2MQTT.

2. **Let the converter detect it** - No configuration is needed. Every Domus40 device reports the same model ID (`0110`), so each converter recognises its model by the device's set of Zigbee endpoints:

   | Model | Endpoints |
   |-------|-----------|
   | 40213 | 8, 9, 14, 21, 81, 82, 83, 84, 238 |
   | 40214 | 8, 9, 14, 21, 22, 81, 82, 83, 84, 238 |
   | 40215 | 8, 9, 14, 25, 81, 82, 83, 84, 238 |
   | 40218 | 8, 9, 14, 24, 81, 82, 83, 84, 238 |
   | 40226 | 8, 14, 81, 82, 83, 84, 238 |

   If the device was paired before the converters were installed, restart Zigbee2MQTT (or use "Reconfigure" on the device page) so it gets matched.

3. **Test your device** - You should now be able to see the state of your switch and control it from Home Assistant or Zigbee2MQTT.

## Supported Models

- 40213
- 40214
- 40215
- 40218
- 40226

## Troubleshooting

### Converter Files Renamed to `.invalid`
If the external converters don't load properly, Zigbee2MQTT will automatically rename them from `efapel_40xxx.js` to `efapel_40xxx.js.invalid`. This prevents them from being loaded.

**Common reasons and solutions:**
- **Syntax error in the converter file** - Check for typos or formatting issues in the code
- **Files in wrong directory** - Double-check that files are in `zigbee2mqtt/external_converters/`

**To fix:**
1. Rename the `.invalid` files back to their original `.js` names
2. Restart Zigbee2MQTT
3. Check the Zigbee2MQTT logs for specific error messages that explain why the file failed to load
4. Correct the issue and restart Zigbee2MQTT

### Device Shows as "Unsupported"
If a paired device isn't picked up by any converter, check its endpoint list. You'll find it on the device's **Clusters** tab in the Zigbee2MQTT UI, or in the device's entry in `zigbee2mqtt/database.db`. If it doesn't exactly match one of the lists in the table above, it may be a model or firmware these converters don't know about yet. Please open an issue with the model number and endpoint list.

## Issues

I need help with the following aspects of these external converters:

- Some of these devices have energy monitoring included, which is currently not supported.


