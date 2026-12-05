// @ts-nocheck
const etch = require('etch');
const EtchComponent = require('../etch-component');

const $ = etch.dom;

// Atomium logo: an atom (nucleus ring and two crossing orbits), followed by the wordmark.
module.exports = class AtomiumLogo extends EtchComponent {
  render() {
    return $.svg(
      {
        className: 'about-logo',
        width: '320px',
        height: '68px',
        viewBox: '0 0 320 68'
      },
      $.svg(
        { x: '0', y: '0', width: '68', height: '68', viewBox: '0 0 100 100' },
        $.g(
          {
            transform: 'translate(10 10) scale(0.15625)',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '40',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round'
          },
          $.circle({ cx: '256', cy: '256', r: '60' }),
          $.path({ d: 'M347.79 23.49A294 159 -45 1 1 230.49 73.33M179.42 401.2A294 159 45 1 1 266.64 459.41' })
        )
      ),
      $.text(
        {
          x: '84',
          y: '50',
          fill: 'currentColor',
          'font-family': "-apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
          'font-size': '46',
          'font-weight': '600',
          'letter-spacing': '1'
        },
        'Atomium'
      )
    );
  }
};
