// priority: 99997

/**
 * @typedef {String} assetLocation String describing a valid minecraft asset location (e.g. minecraft:item/iron_ingot)
 */

/**
 * @typedef {String} textureSet String describing a texture set. These are located at .../instance/kubejs/assets/kubejs/textures/<item/block>/materiallib/, depending on whether the set exists for items, blocks or both
 */

/**
 * @typedef {Object} MaterialObject
 * @property {string} id - Id of the material
 * @property {string[]} colors - Array containing primary and possible secondary color
 * @property {string[]} composition - Dependency components for this component
 * @property {Set} components - Which component to generate for the material
 * @property {textureSet} textureSet - The used texture set for component generation
 * @property {Object} textureOverrides - Sets a custom texture for the component instead of the default texture generation
 * @property {Object} itemOverrides - Sets an item to replace a component
 */

function MaterialBuilder() {
    return this
};

(()=>{
    MaterialBuilder.materialTable = {};

    MaterialBuilder.materials = new Array();

    MaterialBuilder.materialTypes = {
        'composite': {components: ['dust']},
        'metal': {components: ['block', 'nugget', 'plate', 'liquid'], properties: {melting_point: 400, toughness: 50}},
        'salt': {components: ['dust_block'], properties: {compressionlevel: 4}},
        'plastic': {components: ['block', 'liquid']},
        'gem': {components: ['gem_block']}
    };

    const customConsole = Java.createConsole("MaterialLib/Material Console");

    function findNestedComponents(material, component, grade) {
        if (grade > 30) {customConsole.error(`Nested component 30 deep, breaking (${component})`); return;}
        if (component == '') return
        let dependencies = [];
        let result = [];
        let foundComponent = global.ComponentList.find(storedComponent => storedComponent.id == component);
        if (!foundComponent) {customConsole.error(`Component "${component}" does not exist (at material: "${material}")`); return}
        dependencies = foundComponent.dependencies;
        if (dependencies) dependencies.forEach(dependency => findNestedComponents(material, dependency, grade+1).forEach(element => result.pushUnique(element)));
        result.pushUnique(component);
        return result
    };

    MaterialBuilder.prototype.create = function(materialId) {
        this.id = materialId;
        this.colors = {};
        this.components = [];
        this.itemOverrides = {};
        this.textureOverrides = {};
        this.properties = {};
        this.materialType = '';
        customConsole.log(`Starting material registry for "${this.id}"`);
        return this
    };

    MaterialBuilder.prototype.setPrimaryColor = function(color) {
        this.colors.primary = color;
        return this
    };

    MaterialBuilder.prototype.setSecondaryColor = function(color) {
        this.colors.secondary = color;
        return this
    };


    MaterialBuilder.prototype.setComposition = function(composition) {
        this.composition = composition;
        return this
    };

    MaterialBuilder.prototype.addComponents = function(components) {
        components.forEach(component => {
            findNestedComponents(this.id, component, 1).forEach(element => {
                this.components.pushUnique(element);
            });
        });
        return this;
    };

    MaterialBuilder.prototype.setTextureSet = function(textureSet) {
        const setIndex = TextureSetBuilder.setTable[textureSet];
        if (typeof setIndex != 'number') {
            customConsole.error(`Unknown texture set for material ${this.id}: ${textureSet}`);
            return this;
        }

        this.textureSet = textureSet;
        return this
    };

    MaterialBuilder.prototype.addItemOverride = function(component, item) {
        this.itemOverrides[component] = item;
        return this
    };

    MaterialBuilder.prototype.addItemOverrides = function(itemOverrides) {
        itemOverrides.forEach(override => {
            this.itemOverrides[override.component] = override.item;
        });
        return this
    };

    MaterialBuilder.prototype.addTextureOverride = function(component, texture) {
        this.itemOverrides[component] = texture;
        return this
    };

    MaterialBuilder.prototype.addTextureOverrides = function(textureOverrides) {
        textureOverrides.forEach(override => {
            this.textureOverrides[override.component] = override.texture;
        });
        return this
    };

    MaterialBuilder.prototype.addMaterialProperties = function(properties) {
        let keys = Object.keys(properties);
        keys.forEach(key => this.properties[key] = properties[key]);
        return this
    };

    MaterialBuilder.prototype.setMaterialType = function(type) {
        if (MaterialBuilder.materialTypes[type]) {
            customConsole.error(`Invalid type for ${MaterialBuilder.id}: ${type}`);
            return this;
        }

        this.materialType = type;
        let keys = Object.keys(MaterialBuilder.materialTypes[type]);

        if (keys.includes('components')) {
            MaterialBuilder.materialTypes[type].components.forEach(component => {
                this.addComponents(component);
            });
        }

        if (keys.includes('properties')) {
            MaterialBuilder.addMaterialProperties(materialTypes[type].properties);
        };

        return this
    };

    MaterialBuilder.prototype.register = function() {
        let materialKey = MaterialBuilder.materialTable[this.id];
        if (typeof materialKey == 'number') {
            let keys = Object.keys(this)
            keys.forEach(key => materials[materialKey][key] = this[key]);
            customConsole.log(`   Adjusting material "${this.id}"`);
        } else {
            MaterialBuilder.materialTable[this.id] = materials.length;
            materials.push(this);
            customConsole.log(`   Registering material "${this.id}"`);
        }
    };

})();