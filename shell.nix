let
  inputs = import ./.tack;
  pkgs = inputs.nixpkgs.legacyPackages.${builtins.currentSystem};
in
pkgs.mkShell {
  buildInputs = with pkgs; [
    nodejs
    prettierd
    tack
    tailwindcss-language-server
    typescript-language-server
    vscode-langservers-extracted
  ];
}
