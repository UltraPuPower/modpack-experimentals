// priority: 99999

/**
 * @typedef {Object} TextureSet
 * @property {string} id Id of the texture set
 * @property {string} location The location of our texture set
 */

 /**
  * A builder for texture sets
  * @class
  */
function TextureSetBuilder() {
    return this;
};

(()=>{
    TextureSetBuilder.setTable = {};

    TextureSetBuilder.sets = new Array();

    const customConsole = Java.createConsole("MaterialLib/Texture Set Console");

    /**
     * Initiates the creation of a component by setting the id
     * @memberof TextureSetBuilder
     * @param {string} setId The id of the item in the stack
     * @returns {TextureSetBuilder} Component Builder, allows for method chaining
     */
    TextureSetBuilder.prototype.create = function(setId) {
        this.id = setId;
        customConsole.log(`Starting texture set registry for "${this.id}"`);
        return this;
    };

    /**
     * Define the location of the texture set assets
     * @memberof TextureSetBuilder
     * @param {string} location The location of the texture set
     * @returns {TextureSetBuilder} Component Builder, allows for method chaining
     */
    TextureSetBuilder.prototype.addLocation = function(location) {
        this.location = location;
        return this;
    }

    /**
     * Register the component, finishing up the builder
     * @memberof TextureSetBuilder
     */
    TextureSetBuilder.prototype.register = function() {
        let setKey = TextureSetBuilder.setTable[this.id];
        if (typeof setKey == 'number') {
            customConsole.error(`Texture set with id "${this.id}" already exists`);
        } else {
            TextureSetBuilder.setTable[this.id] = TextureSetBuilder.sets.length;
            TextureSetBuilder.sets.push(this);
            customConsole.log(`Registering texture set "${this.id}"`);
        }
    };

})();