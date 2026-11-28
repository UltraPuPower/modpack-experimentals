// priority: 99999

/**
 * @typedef {Object} Component
 * @property {string} id Id of the component
 * @property {string[]} dependencies Dependency components for this component
 * @property {string} type The type of the component (what is this for minecraft? fluid, item, block, etc.)
 * @property {string} state The state of the component (solid, liquid, gas, plasma)
 * @property {string} loader What loader is responsible for the registration of this component
 * @property {number} liquidValue The amount of millibuckets this component should produce when liquefied
 * @property {boolean} castable Whether to generate a mold or not, and subsequently whether the component can be solidified
 */

 /**
  * A builder for components
  * @class
  */
function ComponentBuilder() {
    return this;
};

(()=>{
    ComponentBuilder.componentTable = {};

    ComponentBuilder.components = new Array();

    ComponentBuilder.states = ['solid', 'liquid', 'gas', 'plasma'];

    ComponentBuilder.loaders = ['base'];

    ComponentBuilder.types = ['item', 'block', 'fluid'/*, 'chemical'*/];

    ComponentBuilder.addType = function(type) {
        ComponentBuilder.types.push(type);
    }

    const customConsole = Java.createConsole("MaterialLib/Component Console");

    /**
     * Initiates the creation of a component by setting the id
     * @memberof ComponentBuilder
     * @param {string} componentId The id of the item in the stack
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.create = function(componentId) {
        this.id = componentId;
        this.type = 'item';
        this.state = 'solid';
        this.loader = 'base';
        this.liquidValue = 0;
        this.castable = false;
        customConsole.log(`Starting component registry for "${this.id}"`);
        return this;
    };

    /**
     * Gives the component a type, dictating what minecraft should create for this component
     * @memberof ComponentBuilder
     * @param {string} type A permitted type, dictated by your loaders
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.setType = function(type) {
        if (ComponentBuilder.types.includes(type)) {
            this.type = type;
        } else customConsole.warn(`Invalid type for ${this.id}: ${type}`)
        return this;
    };

    /**
     * Gives the component a state, dictating what type of recipes it can work with
     * @memberof ComponentBuilder
     * @param {string} state A permitted state
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.setState = function(state) {
        if (ComponentBuilder.states.includes(state)) {
            this.state = state;
        } else customConsole.warn(`Invalid state for ${this.id}: ${state}`)
        return this;
    };

    /**
     * Sets the actual loader of your component, for registration of the item/fluid/whatever
     * @memberof ComponentBuilder
     * @param {string} loader A permitted loader, dictated by your addons
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.setLoader = function(loader) {
        if (ComponentBuilder.loaders.includes(loader)) {
            this.loader = loader;
        } else customConsole.warn(`Invalid loader for ${this.id}: ${loader}`)
        return this;
    };

    /**
     * Set the amount of fluid this component should be molten into
     * @memberof ComponentBuilder
     * @param {string} value The amount, as an int, where 1 => 1 mb
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.setLiquidValue = function(value) {
        this.liquidValue = value
        return this;
    };

    /**
     * Whether or not we can cast this component out of a liquid
     * @memberof ComponentBuilder
     * @param {boolean} boolean T/F
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.isCastable = function(boolean) {
        this.castable = boolean;
        return this;
    };

    /**
     * Sets the dependencies of the component, deleting any pre-existing ones
     * @memberof ComponentBuilder
     * @param {string[]} dependencies An array containing the id's of already existing components
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.setDependencies = function(dependencies) {
        this.dependencies = [];
        this.addDependencies(dependencies);
        return this;
    };

    /**
     * Adds dependencies to the component, keeping the pre-existing ones
     * @memberof ComponentBuilder
     * @param {string[]} dependencies An array containing the id's of already existing components
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.addDependencies = function(dependencies) {
        if (!this.dependencies) this.dependencies = [];
        dependencies.forEach(component => {
            let componentKey = ComponentBuilder.componentTable[component];
            if (typeof componentKey != 'number') customConsole.error(`Failed to apply component "${component}" as a dependency of "${this.id}"`);
            else this.dependencies.pushUnique(component)
        });
        return this;
    };

    /**
     * Adds this component as a depency to the supplied component
     * @memberof ComponentBuilder
     * @param {string} component The id of the component that should depend on this one
     * @returns {ComponentBuilder} Component Builder, allows for method chaining
     */
    ComponentBuilder.prototype.addDependant = function(component) {
        let componentIndex = ComponentBuilder.componentTable[component];

        let componentObj = testcomponentList[componentIndex];
        componentObj.dependencies.pushUnique(this.componentId);

        testcomponentList[componentIndex] = componentObj;
        return this;
    };

    /**
     * Register the component, finishing up the builder
     * @memberof ComponentBuilder
     */
    ComponentBuilder.prototype.register = function() {
        let componentKey = ComponentBuilder.componentTable[this.id];
        if (typeof componentKey == 'number') {
            customConsole.error(`Component with id "${this.id}" already exists`);
        } else {
            ComponentBuilder.componentTable[this.id] = ComponentBuilder.components.length;
            ComponentBuilder.components.push(this);
            customConsole.log(`Registering component "${this.id}"`);
        }
    };

})();