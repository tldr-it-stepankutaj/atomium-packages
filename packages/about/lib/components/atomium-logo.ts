// @ts-nocheck
const etch = require('etch');
const EtchComponent = require('../etch-component');

const $ = etch.dom;

// Atomium logo: an "A" built from nodes and bonds, followed by the wordmark.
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
            stroke: 'currentColor',
            'stroke-width': '7',
            'stroke-linecap': 'round',
            fill: 'currentColor'
          },
          $.path({ d: 'M18 89 L50 11 L82 89 M29.9 60 L70.1 60', fill: 'none' }),
          $.circle({ cx: '50', cy: '11', r: '9', stroke: 'none' }),
          $.circle({ cx: '18', cy: '89', r: '8', stroke: 'none' }),
          $.circle({ cx: '82', cy: '89', r: '8', stroke: 'none' }),
          $.circle({ cx: '29.9', cy: '60', r: '5.5', stroke: 'none' }),
          $.circle({ cx: '70.1', cy: '60', r: '5.5', stroke: 'none' })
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
        'atomium'
      )
    );
  }
};
